const lookup: ReadonlySet<string> = new Set(['first']);

export const frozen = Object.freeze({ mode: 'closed' });
export const constant = { mode: 'closed' } as const;
export const checked = { mode: 'closed' } as const satisfies Record<string, string>;
export const list: readonly string[] = ['closed'];
export const record: Readonly<Record<string, string>> = { mode: 'closed' };
export const isKnown = lookup.has('first');
export const asserted = ['closed'] as readonly string[];
export const assertedSet = new Set(['closed']) as ReadonlySet<string>;

export class Holder {
  static readonly mode = 'closed';
  static readonly modes: ReadonlySet<string> = new Set(['closed']);
  private readonly seen = new Set<string>();

  add(name: string): void {
    this.seen.add(name);
  }
}
