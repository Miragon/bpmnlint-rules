export class Planted {
  run(numbers: number[]): number {
    return Math.max.apply(Math, numbers);
  }
}
