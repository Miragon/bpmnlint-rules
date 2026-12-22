function sum(left: number, right: number): number {
  return left + right;
}

it('adds', () => {
  expect(sum(1, 2), 'a message is allowed').toBe(3);
});
