const planted = new Map<string, string>();

export class Cache {
  has(key: string): boolean {
    return planted.has(key);
  }
}
