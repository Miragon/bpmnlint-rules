/**
 * Lint rules for this package's encapsulation conventions that Oxlint has no built-in rule for:
 * behaviour lives in classes, and nothing on module level can be changed.
 */

const TYPE_ONLY_WRAPPERS = new Set([
  'ParenthesizedExpression',
  'TSAsExpression',
  'TSNonNullExpression',
  'TSSatisfiesExpression',
  'TSTypeAssertion',
]);

function isObjectFreeze(node) {
  return (
    node.type === 'CallExpression' &&
    node.callee.type === 'MemberExpression' &&
    node.callee.object.name === 'Object' &&
    node.callee.property.name === 'freeze'
  );
}

function unwrapTypes(node) {
  return node && TYPE_ONLY_WRAPPERS.has(node.type) ? unwrapTypes(node.expression) : node;
}

/** The value itself, without the type assertions and `Object.freeze` around it. */
function unwrap(node) {
  const value = unwrapTypes(node);
  return value && isObjectFreeze(value) ? unwrap(value.arguments[0]) : value;
}

/**
 * The functions a module-level value consists of: the value itself, or what an object, an array or a
 * conditional holds. A callback passed to a call is no such function.
 */
function functionsIn(expression) {
  const value = unwrap(expression);
  switch (value?.type) {
    case 'ArrowFunctionExpression':
    case 'FunctionExpression':
      return [value];
    case 'ObjectExpression':
      return value.properties.flatMap((property) => functionsIn(property.value));
    case 'ArrayExpression':
      return value.elements.flatMap((element) => functionsIn(element));
    case 'ConditionalExpression':
      return [value.consequent, value.alternate].flatMap((branch) => functionsIn(branch));
    default:
      return [];
  }
}

function moduleLevelFunctions(statement) {
  const isExport = /^Export(Named|Default)Declaration$/.test(statement.type);
  const declaration = isExport ? statement.declaration : statement;
  switch (declaration?.type) {
    case 'FunctionDeclaration':
      return [declaration];
    case 'VariableDeclaration':
      return declaration.declarations.flatMap((declarator) => functionsIn(declarator.init));
    default:
      return isExport ? functionsIn(declaration) : [];
  }
}

const noFreeFunction = {
  meta: {
    type: 'problem',
    docs: { description: 'Behaviour lives in classes: no function on module level.' },
    schema: [],
    messages: {
      free: 'Top-level functions belong in a class, or in a utils/ module when they are pure helpers.',
    },
  },
  create(context) {
    return {
      Program(program) {
        for (const node of program.body.flatMap(moduleLevelFunctions)) {
          context.report({ node, messageId: 'free' });
        }
      },
    };
  },
};

/** The variables a module declares on its top level, each with whether an importer can reach it. */
function moduleLevelVariables(program) {
  const exportedNames = new Set(
    program.body
      .filter((statement) => statement.type === 'ExportNamedDeclaration' && !statement.source)
      .flatMap((statement) => statement.specifiers.map((specifier) => specifier.local.name)),
  );
  return program.body.flatMap((statement) => {
    const isExportStatement = statement.type === 'ExportNamedDeclaration';
    const declaration = isExportStatement ? statement.declaration : statement;
    return declaration?.type === 'VariableDeclaration'
      ? declaration.declarations.map((node) => ({
          node,
          kind: declaration.kind,
          isExported: isExportStatement || exportedNames.has(node.id.name),
        }))
      : [];
  });
}

const MUTABLE_COLLECTIONS = new Set(['Map', 'Set', 'WeakMap', 'WeakSet']);
const READONLY_TYPES = new Set(['Readonly', 'ReadonlyArray', 'ReadonlyMap', 'ReadonlySet']);

function isReadonlyType(type) {
  return type?.type === 'TSTypeReference'
    ? READONLY_TYPES.has(type.typeName.name)
    : type?.type === 'TSTypeOperator' && type.operator === 'readonly';
}

/** `as const`, or an assertion to a readonly type. */
function isReadonlyAssertion(node) {
  return (
    node.type === 'TSAsExpression' &&
    (node.typeAnnotation.typeName?.name === 'const' || isReadonlyType(node.typeAnnotation))
  );
}

/** A `Map` or `Set` that can still be written to: `Object.freeze` does not stop `set` and `add`. */
function isWritableCollection(node) {
  if (!node || isReadonlyAssertion(node)) {
    return false;
  }
  if (TYPE_ONLY_WRAPPERS.has(node.type)) {
    return isWritableCollection(node.expression);
  }
  return isObjectFreeze(node)
    ? isWritableCollection(node.arguments[0])
    : node.type === 'NewExpression' && MUTABLE_COLLECTIONS.has(node.callee.name);
}

const noModuleState = {
  meta: {
    type: 'problem',
    docs: {
      description: 'No mutable state on module level or in a static field: all linters share it.',
    },
    schema: [],
    messages: {
      variable:
        'Every linter shares this state. Make it `const` / `static readonly`, or a field of an instance.',
      collection:
        'Every linter shares this collection. Type it `ReadonlyMap` / `ReadonlySet`, or make it a field of an instance.',
    },
  },
  create(context) {
    const check = (node, isReassignable, typeAnnotation, value) => {
      if (isReassignable) {
        context.report({ node, messageId: 'variable' });
      } else if (isWritableCollection(value) && !isReadonlyType(typeAnnotation?.typeAnnotation)) {
        context.report({ node, messageId: 'collection' });
      }
    };
    return {
      Program(program) {
        for (const { node, kind } of moduleLevelVariables(program)) {
          check(node, kind !== 'const', node.id.typeAnnotation, node.init);
        }
      },
      PropertyDefinition(node) {
        if (node.static) {
          check(node, !node.readonly, node.typeAnnotation, node.value);
        }
      },
    };
  },
};

/** An object, array or collection that nothing keeps an importer from changing. */
function isOpenLiteral(node) {
  if (!node || isReadonlyAssertion(node)) {
    return false;
  }
  if (TYPE_ONLY_WRAPPERS.has(node.type)) {
    return isOpenLiteral(node.expression);
  }
  return ['ArrayExpression', 'ObjectExpression'].includes(node.type) || isWritableCollection(node);
}

const noOpenExport = {
  meta: {
    type: 'problem',
    docs: { description: 'No exported object, array or collection an importer could change.' },
    schema: [],
    messages: {
      open: 'Any importer can change this export. Close it with `as const`, a readonly type or, unless it is a Map or Set, `Object.freeze`.',
    },
  },
  create(context) {
    return {
      Program(program) {
        for (const { node, isExported } of moduleLevelVariables(program)) {
          const hasReadonlyType = isReadonlyType(node.id.typeAnnotation?.typeAnnotation);
          if (isExported && isOpenLiteral(node.init) && !hasReadonlyType) {
            context.report({ node, messageId: 'open' });
          }
        }
      },
      ExportDefaultDeclaration(node) {
        if (isOpenLiteral(node.declaration)) {
          context.report({ node, messageId: 'open' });
        }
      },
    };
  },
};

export default {
  meta: { name: 'encapsulation' },
  rules: {
    'no-free-function': noFreeFunction,
    'no-module-state': noModuleState,
    'no-open-export': noOpenExport,
  },
};
