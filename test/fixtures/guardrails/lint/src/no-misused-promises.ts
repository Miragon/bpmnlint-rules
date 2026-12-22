export class Planted {
  run(names: string[]): void {
    names.forEach(async (name) => {
      await Promise.resolve(name);
    });
  }
}
