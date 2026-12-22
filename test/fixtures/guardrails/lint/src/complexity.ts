export class Planted {
  run(value: number): number {
    return [
      value > 0 ? 0 : 0,
      value > 1 ? 1 : 0,
      value > 2 ? 2 : 0,
      value > 3 ? 3 : 0,
      value > 4 ? 4 : 0,
      value > 5 ? 5 : 0,
      value > 6 ? 6 : 0,
      value > 7 ? 7 : 0,
      value > 8 ? 8 : 0,
      value > 9 ? 9 : 0,
    ].length;
  }
}
