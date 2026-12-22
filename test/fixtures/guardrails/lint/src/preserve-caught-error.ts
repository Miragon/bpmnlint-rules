export class Planted {
  run(source: string): unknown {
    try {
      return JSON.parse(source);
    } catch (error) {
      throw new Error(`unreadable: ${String(error)}`);
    }
  }
}
