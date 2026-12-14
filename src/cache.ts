import { id } from "./model";
export function accountCache(uid: string, trusted = false) {
  const name = "sinvocab-v1-" + id.parse(uid);
  let closed = false;
  let opening: Promise<IDBDatabase> | undefined;
  function open() {
    return (opening ??= new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(name, 1);
      req.onupgradeneeded = () => req.result.createObjectStore("records");
      req.onerror = req.onblocked = () => reject(Error("storage"));
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          closed = true;
          db.close();
        };
        if (closed) db.close();
        resolve(db);
      };
    }));
  }
  async function run(key: string, row?: unknown) {
    if (!trusted || closed) return;
    try {
      const db = await open();
      if (closed) return;
      return await new Promise<unknown>((resolve, reject) => {
        const tx = db.transaction("records", row ? "readwrite" : "readonly");
        const store = tx.objectStore("records");
        const req = row ? store.put(row, key) : store.get(key);
        tx.oncomplete = () => resolve(closed ? undefined : req.result);
        tx.onabort = () => reject(Error("storage"));
      });
    } catch {
      throw Error("storage");
    }
  }
  return {
    write: (key: string, value: unknown, syncAt: number) =>
      run(key, { uid, value, syncAt, version: 1 }),
    async read(key: string, now = Date.now()) {
      const row = (await run(key)) as
        | { version: number; uid: string; syncAt: number; value: unknown }
        | undefined;
      if (
        row?.version === 1 &&
        row.uid === uid &&
        Number.isSafeInteger(row.syncAt) &&
        row.syncAt <= now &&
        now - row.syncAt < 604800000
      )
        return row.value;
    },
    async clear() {
      closed = true;
      try {
        (await opening)?.close();
      } catch {
        /* attempt deletion even after open failure */
      }
      await new Promise<void>((resolve, reject) => {
        const req = indexedDB.deleteDatabase(name);
        req.onsuccess = () => resolve();
        req.onblocked = req.onerror = () => reject(Error("storage"));
      });
    },
  };
}
