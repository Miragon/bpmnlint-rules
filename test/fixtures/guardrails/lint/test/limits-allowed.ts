let calls = 0;

export function count(first: number, second: number, third: number, fourth: number, fifth: number): number {
  calls += Math.random() + Date.now();
  console.log(calls);
  return first + second + third + fourth + fifth;
}
