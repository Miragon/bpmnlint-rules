export class AtTheLimits {
  sum(first: number, second: number, third: number, fourth: number): number {
    return first + second + third + fourth;
  }

  run(): void {
    // Neither this comment nor the blank line below counts.

    this.step(0);
    this.step(1);
    this.step(2);
    this.step(3);
    this.step(4);
    this.step(5);
    this.step(6);
    this.step(7);
    this.step(8);
    this.step(9);
    this.step(10);
    this.step(11);
    this.step(12);
    this.step(13);
    this.step(14);
    this.step(15);
    this.step(16);
    this.step(17);
    this.step(18);
    this.step(19);
    this.step(20);
    this.step(21);
    this.step(22);
    this.step(23);
    this.step(24);
    this.step(25);
    this.step(26);
    this.step(27);
    this.step(28);
    this.step(29);
    this.step(30);
    this.step(31);
    this.step(32);
    this.step(33);
    this.step(34);
    this.step(35);
    this.step(36);
    this.step(37);
  }

  nested(rows: number[][]): void {
    for (const row of rows) {
      for (const cell of row) {
        if (cell > 0) {
          this.step(cell);
        }
      }
    }
  }

  complexity(value: number): number {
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
    ].length;
  }

  private step(index: number): number {
    return index;
  }
}
