import { is } from 'bpmnlint-utils';

import { ExecutionEngine } from '../../../toolkit/engine/ExecutionEngine';
import type { ModdleElement, Reporter, Rule } from '../../../core/moddle';
import { defineRule } from '../../../core/utils/defineRule';
import { isDiagramInterchangeRoot } from '../../../toolkit/diagram/utils/elements';

import type { SavePointKey, Slot } from './SavePointDefaults';
import { SavePointFlag } from '../../../toolkit/engine/SavePointFlag';
import { SavePointLocator } from './SavePointLocator';
import { SavePointPolicy } from './SavePointPolicy';
import type { SavePointConfig } from './SavePointPolicy';

const SLOTS: Slot[] = ['before', 'after'];

/**
 * Reports Camunda 7 save points (`camunda:asyncBefore`, `camunda:asyncAfter`) that the configured
 * policy requires but are missing, or forbids but are set.
 *
 * Without a save point a failure rolls back to the last wait state: a user's completion is undone,
 * side effects run twice, or the incident shows at the wrong activity. An unneeded one only adds a
 * job. None of that is visible in the modeler.
 */
class AsyncContinuations implements Rule {
  private readonly locator = new SavePointLocator();
  private readonly policy: SavePointPolicy;

  constructor(config?: SavePointConfig) {
    this.policy = new SavePointPolicy(config);
  }

  check(node: ModdleElement, reporter: Reporter): false | void {
    if (isDiagramInterchangeRoot(node)) {
      return false;
    }

    if (!node.id || !is(node, 'bpmn:FlowNode') || !ExecutionEngine.is(node, 'c7')) {
      return;
    }

    for (const { flagOwner, key } of this.locator.locate(node)) {
      for (const slot of SLOTS) {
        const finding = this.findingFor(key, slot, SavePointFlag.isSet(flagOwner, slot));
        if (finding !== undefined) {
          reporter.report(node.id, finding);
        }
      }
    }
  }

  private findingFor(key: SavePointKey, slot: Slot, isFlagSet: boolean): string | undefined {
    const expectation = this.policy.expectationFor(key, slot);
    const flag = SavePointFlag.nameOf(slot);

    if (expectation === 'required' && !isFlagSet) {
      const reason = this.policy.defaultReasonFor(key, slot, expectation);
      return reason ?? `Add ${flag}: the save-point policy requires it for ${key}`;
    }
    if (expectation === 'forbidden' && isFlagSet) {
      const reason = this.policy.defaultReasonFor(key, slot, expectation);
      return reason ?? `Remove ${flag}: the save-point policy forbids it for ${key}`;
    }
    return undefined;
  }
}

export default defineRule(
  { ruleName: 'async-continuations', kind: 'engine-specific', targetEngine: 'c7' },
  AsyncContinuations,
);
