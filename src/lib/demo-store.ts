// Only known UI keys are persisted. Storage may be unavailable or become read-only.
type Key =
  | "specwatt-channels"
  | "specwatt-reduce-motion"
  | "specwatt-consent"
  | "specwatt-plans";

export function createDemoStore(
  storage: () => Pick<Storage, "getItem" | "setItem">,
) {
  const pending = new Map<Key, string>();
  return {
    getItem(key: Key) {
      if (pending.has(key)) return pending.get(key)!;
      try {
        return storage().getItem(key);
      } catch {
        return null;
      }
    },
    setItem(key: Key, value: string) {
      try {
        storage().setItem(key, value);
        pending.delete(key);
        return true;
      } catch {
        pending.set(key, value);
        return false;
      }
    },
  };
}

export const demoStore = createDemoStore(() => window.localStorage);
