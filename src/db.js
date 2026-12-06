// Almacén en IndexedDB: fotos, audios de las notas y contenido compartido desde otras apps.
const DB_NAME = 'mi-agenda';
const DB_VERSION = 2; // v1: photos + inbox · v2: + audios
let dbp = null;

export function openDB() {
  if (dbp) return dbp;
  dbp = new Promise((resolve, reject) => {
    const r = indexedDB.open(DB_NAME, DB_VERSION);
    r.onupgradeneeded = () => {
      const db = r.result;
      if (!db.objectStoreNames.contains('photos')) db.createObjectStore('photos', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('inbox')) db.createObjectStore('inbox');
      if (!db.objectStoreNames.contains('audios')) db.createObjectStore('audios', { keyPath: 'id' });
    };
    r.onsuccess = () => {
      const db = r.result;
      // Si otra pestaña/versión necesita actualizar la base de datos, la soltamos
      db.onversionchange = () => { db.close(); dbp = null; };
      resolve(db);
    };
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

export const putAudio = (rec) => run('audios', 'readwrite', (s) => s.put(rec));
export const getAudio = (id) => run('audios', 'readonly', (s) => s.get(id));
export const audioKeys = () => run('audios', 'readonly', (s) => s.getAllKeys());
export const delAudios = (ids) => run('audios', 'readwrite', (s) => { (ids || []).forEach((id) => s.delete(id)); });

// Para copias de seguridad
export const allRecords = (store) => run(store, 'readonly', (s) => s.getAll());
export const replaceAll = (store, recs) => run(store, 'readwrite', (s) => { s.clear(); (recs || []).forEach((r) => s.put(r)); });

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
