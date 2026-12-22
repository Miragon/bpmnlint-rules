/**
 * Lint rules for this package's "classes first" convention that Oxlint has no built-in rule for.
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

/** The value itself, without the type assertions and `Object.freeze` around it. */
function unwrap(node) {
  if (node && TYPE_ONLY_WRAPPERS.has(node.type)) {
    return unwrap(node.expression);
  }
  return node && isObjectFreeze(node) ? unwrap(node.arguments[0]) : node;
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

export default {
  meta: { name: 'encapsulation' },
  rules: { 'no-free-function': noFreeFunction },
};
