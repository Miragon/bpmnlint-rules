export class Planted {
  count(kind: string): number {
    let total = 0;
    switch (kind) {
      case 'first':
        total += 1;
      case 'second':
        total += 2;
    }
    return total;
  }
}
