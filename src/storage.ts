// localStorage can be unavailable (private browsing, blocked third-party storage) or
// hold corrupt values. Every access goes through these helpers so neither case can
// stop the extension from loading.

function store(): Storage | null {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

export function readLocal(key: string): string | null {
  try {
    return store()?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function readLocalJson(key: string): unknown {
  const raw = readLocal(key);
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

/** Returns false when the value could not be stored. */
export function writeLocal(key: string, value: string): boolean {
  try {
    const s = store();
    if (!s) return false;
    s.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeLocal(key: string): void {
  try {
    store()?.removeItem(key);
  } catch {
    /* nothing to remove when storage is blocked */
  }
}
