// 4. Generics sederhana pada Class
export class LocalStorageRepository<T extends { id: string }> {
  private storageKey: string;

  constructor(storageKey: string) {
    this.storageKey = storageKey;
  }

  public getAll(): T[] {
    const rawData: string | null = localStorage.getItem(this.storageKey);
    if (!rawData) {
      return [];
    }

    try {
      return JSON.parse(rawData) as T[];
    } catch {
      return [];
    }
  }

  public saveAll(items: T[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(items));
  }
}

// Generics sederhana pada Function
export function filterItems<T>(
  items: T[],
  predicate: (item: T) => boolean
): T[] {
  return items.filter(predicate);
}