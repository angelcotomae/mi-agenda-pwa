// Pequeño almacén en IndexedDB: fotos de las notas y contenido compartido desde otras apps.
const DB_NAME = 'mi-agenda';
let dbp = null;

export function openDB() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, 1);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('inbox')) db.createObjectStore('inbox');
    };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  dbp.catch(() => { dbp = null; });
  return dbp;
}

function run(store, mode, fn) {
  return openDB().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction(store, mode);
    let out;
    const req = fn(t.objectStore(store));
    if (req) req.onsuccess = () => { out = req.result; };
    t.oncomplete = () => resolve(out);
    t.onerror = t.onabort = () => reject(t.error);
  }));
}

export const putPhoto = (rec) => run('photos', 'readwrite', (s) => s.put(rec));
export const getPhoto = (id) => run('photos', 'readonly', (s) => s.get(id));
export const photoKeys = () => run('photos', 'readonly', (s) => s.getAllKeys());
export const delPhotos = (ids) => run('photos', 'readwrite', (s) => { (ids || []).forEach((id) => s.delete(id)); });

export const setInbox = (value) => run('inbox', 'readwrite', (s) => s.put(value, 'share'));
export function takeInbox() {
  return openDB().then((db) => new Promise((resolve, reject) => {
    const t = db.transaction('inbox', 'readwrite');
    const s = t.objectStore('inbox');
    let v;
    const g = s.get('share');
    g.onsuccess = () => { v = g.result; s.delete('share'); };
    t.oncomplete = () => resolve(v);
    t.onerror = t.onabort = () => reject(t.error);
  }));
}
