export class Planted {
  run(rows: number[][]): void {
    for (const row of rows) {
      for (const cell of row) {
        if (cell > 0) {
          if (cell > 1) {
            this.run([[cell]]);
          }
        }
      }
    }
  }
}
