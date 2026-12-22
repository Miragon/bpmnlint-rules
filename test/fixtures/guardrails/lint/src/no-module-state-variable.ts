let planted = 0;

export class Counter {
  next(): number {
    planted += 1;
    return planted;
  }
}
