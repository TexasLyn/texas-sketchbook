export interface Draft {
  id: string;
  source: string;
  title: string;
  saved: number;
}

type Pending = { next: Draft; previous: number };
const recoveryKey = 'texas-sketchbook:unfinished';

// Keep one transaction per draft so switching or importing never replaces a
// different manuscript. Completion, not request success, means it was saved.
export async function openDesk() {
  const db = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('texas-sketchbook', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  function run<T>(fn: (store: IDBObjectStore) => IDBRequest<T>, mode: IDBTransactionMode = 'readwrite') {
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction('drafts', mode);
      const req = fn(tx.objectStore('drafts'));
      tx.oncomplete = () => resolve(req.result);
      tx.onabort = () => reject(tx.error);
    });
  }
  const writing = new Map<string, Pending>();
  async function save(draft: Draft, previous: number) {
    writing.set(draft.id, { next: draft, previous });
    const result = await new Promise<Draft | true | null>((resolve, reject) => {
      const tx = db.transaction('drafts', 'readwrite');
      const s = tx.objectStore('drafts');
      const existing = s.get(draft.id);
      let conflict: Draft | true | null = null;
      existing.onsuccess = () => {
        if ((existing.result?.saved ?? 0) === previous) s.put(draft);
        else conflict = existing.result ?? true;
      };
      tx.oncomplete = () => resolve(conflict);
      tx.onabort = () => reject(tx.error);
    });
    if (writing.get(draft.id)?.next === draft) writing.delete(draft.id);
    return result;
  }

  // Reload can interrupt the asynchronous comparison above. Only checkpoint
  // unfinished transactions, in this tab, and recheck revisions on recovery.
  function checkpoint() {
    if (!writing.size) return true;
    try {
      sessionStorage.setItem(recoveryKey, JSON.stringify([...writing.values()]));
      return true;
    } catch {
      return false;
    }
  }
  async function recover() {
    let items: Pending[];
    try {
      items = JSON.parse(sessionStorage.getItem(recoveryKey) ?? '[]');
      if (!Array.isArray(items) || !items.length) return;
    } catch {
      return;
    }
    for (const item of items) {
      const next = item?.next;
      if (
        typeof next?.id !== 'string' ||
        typeof next.source !== 'string' ||
        typeof next.title !== 'string' ||
        !Number.isFinite(next.saved) ||
        !Number.isFinite(item.previous)
      )
        continue;
      const conflict = await save(next, item.previous);
      if (conflict && (conflict === true || conflict.source !== next.source)) {
        // Another tab edited/deleted the original, or several quick saves
        // were interrupted. Restore a separate copy and keep the old draft.
        const id = self.crypto.randomUUID?.() ?? 'recovered-' + Date.now() + '-' + Math.random();
        await save({ ...next, id, saved: Date.now() }, 0);
      }
    }
    sessionStorage.removeItem(recoveryKey);
  }
  return {
    list: async () => {
      await recover();
      return run<Draft[]>((s) => s.getAll(), 'readonly');
    },
    save,
    checkpoint,
    remove: (id: string, previous: number) =>
      run((s) => {
        const existing = s.get(id);
        existing.onsuccess = () => {
          if (existing.result?.saved !== previous) s.transaction.abort();
          else s.delete(id);
        };
        return existing;
      }),
    close: () => db.close(),
  };
}
