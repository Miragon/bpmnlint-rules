/**
 * The Miragon rule-set — the only folder whose rule source we author.
 *
 * It bundles the DI/naming/visual rules ported from `bpmnlint-plugin-agentic`, plus the thin,
 * non-engine Miragon opinion layers exposed as `plugin:@miragon/rules/recommended-for-modeling`
 * and `plugin:@miragon/rules/recommended-for-automation`.
 *
 * The npm package is `@miragon/bpmnlint-plugin-rules`; in a `.bpmnlintrc` bpmnlint expands the short
 * form `@miragon/rules` to it. So config rule references use the short {@link MIRAGON_NAME}
 * (`@miragon/rules`), while the resolver cache keys use the expanded {@link MIRAGON_PLUGIN}
 * (`@miragon/bpmnlint-plugin-rules`) that bpmnlint normalises to before calling the resolver.
 */
import type { BpmnlintConfig, ResolverEntries } from '../../core/bpmnlint-config';
import { SeverityPolicy } from '../../core/SeverityPolicy';
import type { MiragonLayerName } from '../../core/SeverityPolicy';
import type { DeclaredRuleFactory } from '../../core/utils/defineRule';
import { frozenConfig } from '../../core/utils/frozenConfig';

import boundaryEventMarkerOverlap from './boundary-event-marker-overlap';
import asyncContinuations from './async-continuations';
import elementIdNaming from './element-id-naming';
import exclusiveGatewayMarkerVisible from './exclusive-gateway-marker-visible';
import flowConnectionSide from './flow-connection-side';
import flowCrossing from './flow-crossing';
import flowOrthogonal from './flow-orthogonal';
import flowTargetAlignment from './flow-target-alignment';
import flowThroughElement from './flow-through-element';
import labelAlignment from './label-alignment';
import labelPlacement from './label-placement';
import messageNameNaming from './message-name-naming';
import noGeneratedIds from './no-generated-ids';
import textAnnotationFit from './text-annotation-fit';
import workerTopicNaming from './worker-topic-naming';

/** The expanded plugin package name — the prefix every resolver cache key uses. */
export const MIRAGON_PLUGIN = '@miragon/bpmnlint-plugin-rules';

/** The short plugin name a `.bpmnlintrc` writes (`@miragon/rules/<rule>`, `plugin:@miragon/rules/<config>`). */
export const MIRAGON_NAME = '@miragon/rules';

const ruleFactoriesByName = {
  [noGeneratedIds.ruleName]: noGeneratedIds,
  [elementIdNaming.ruleName]: elementIdNaming,
  [workerTopicNaming.ruleName]: workerTopicNaming,
  [messageNameNaming.ruleName]: messageNameNaming,
  [flowThroughElement.ruleName]: flowThroughElement,
  [labelAlignment.ruleName]: labelAlignment,
  [labelPlacement.ruleName]: labelPlacement,
  [flowConnectionSide.ruleName]: flowConnectionSide,
  [flowTargetAlignment.ruleName]: flowTargetAlignment,
  [flowCrossing.ruleName]: flowCrossing,
  [flowOrthogonal.ruleName]: flowOrthogonal,
  [boundaryEventMarkerOverlap.ruleName]: boundaryEventMarkerOverlap,
  [exclusiveGatewayMarkerVisible.ruleName]: exclusiveGatewayMarkerVisible,
  [asyncContinuations.ruleName]: asyncContinuations,
  [textAnnotationFit.ruleName]: textAnnotationFit,
};

/** The short (unprefixed) name of a rule this plugin ships, as each rule file declares it. */
export type MiragonRuleName = keyof typeof ruleFactoriesByName;

/** The rule factories this plugin ships, keyed by their short (unprefixed) name. */
export const miragonRuleFactories: Readonly<Record<string, DeclaredRuleFactory>> =
  Object.freeze(ruleFactoriesByName);

const severityPolicy = new SeverityPolicy(MIRAGON_NAME, miragonRuleFactories);

/**
 * The Miragon opinion layer for **modeling**, exposed as
 * `plugin:@miragon/rules/recommended-for-modeling`.
 *
 * Tuned for hand-drawn, human-facing diagrams: bpmnlint's own `standard-size` at `warn` (a superset
 * of what a custom sizing rule would do, kept in sync with bpmn-js upstream), layout hints at `warn`,
 * misdrawn elements at `error`, and everything execution-only `off`.
 */
export const miragonRecommendedForModeling = frozenConfig({
  rules: {
    'bpmnlint/standard-size': 'warn',
    ...severityPolicy.ruleSetFor('recommended-for-modeling'),
  },
});

/**
 * The Miragon opinion layer for **automation**, exposed as
 * `plugin:@miragon/rules/recommended-for-automation`.
 *
 * Tuned for executable processes: every engine-agnostic Miragon rule on, but as a non-blocking
 * `warn`, alongside `standard-size` at `warn`. Engine-specific and scheme rules stay `off` — opt-in
 * via `strict` or a consumer's own config.
 */
export const miragonRecommendedForAutomation = frozenConfig({
  rules: {
    'bpmnlint/standard-size': 'warn',
    ...severityPolicy.ruleSetFor('recommended-for-automation'),
  },
});

/**
 * Every Miragon rule at `error` — the opt-in `plugin:@miragon/rules/strict`. It also raises
 * bpmnlint's `fake-join` to `error`: `bpmnlint:recommended` already fails an implicit split and a
 * gateway that joins and forks, but only warns on an implicit join, whose tokens each pass on
 * their own and run the rest of the process twice.
 */
export const miragonStrict = frozenConfig({
  rules: {
    'bpmnlint/fake-join': 'error',
    ...severityPolicy.ruleSetFor('strict'),
  },
});

export const miragonLayers: Readonly<Record<MiragonLayerName, Readonly<BpmnlintConfig>>> =
  Object.freeze({
    'recommended-for-modeling': miragonRecommendedForModeling,
    'recommended-for-automation': miragonRecommendedForAutomation,
    strict: miragonStrict,
  });

/** This folder's fragment of the bundled StaticResolver cache. */
export const resolverEntries: Readonly<ResolverEntries> = {
  ...Object.fromEntries(
    Object.entries(miragonLayers).map(([layerName, layer]) => [
      `config:${MIRAGON_PLUGIN}/${layerName}`,
      layer,
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(miragonRuleFactories).map(([name, factory]) => [
      `rule:${MIRAGON_PLUGIN}/${name}`,
      factory,
    ]),
  ),
};

export {
  asyncContinuations,
  boundaryEventMarkerOverlap,
  elementIdNaming,
  exclusiveGatewayMarkerVisible,
  flowConnectionSide,
  flowCrossing,
  flowOrthogonal,
  flowTargetAlignment,
  flowThroughElement,
  labelAlignment,
  labelPlacement,
  messageNameNaming,
  noGeneratedIds,
  textAnnotationFit,
  workerTopicNaming,
};
