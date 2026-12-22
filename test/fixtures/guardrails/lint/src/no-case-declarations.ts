export class Planted {
  pick(kind: string): number {
    switch (kind) {
      case 'planted':
        const size = 1;
        return size;
      default:
        return 0;
    }
  }
}
