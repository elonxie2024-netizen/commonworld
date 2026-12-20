// Which world the address bar points at, and the worlds kept in this browser. A link reads ?seed=123 (with &run=2 for a second world
// from the same seed, and &people=500 when the starting population is not the usual one). The seed alone rebuilds only the start of a
// world, so what you have played is saved here too and the link brings it back.
export const PEOPLE = 2000, KEEP = 20;

/** {seed, run, people} from a query string; seed is null for a fresh visit, "?seed=random" or anything unreadable. */
export function readAddress(search) {
  const q = new URLSearchParams(search), whole = (name, fallback) => { const n = Number(q.get(name)); return Number.isSafeInteger(n) && n >= 1 ? n : fallback; };
  return {seed: whole('seed', null), run: whole('run', 1), people: Math.min(20000, Math.max(80, whole('people', PEOPLE)))};
}

export function addressFor({seed, run = 1, people = PEOPLE}) {
  return `?seed=${seed}${run > 1 ? `&run=${run}` : ''}${people !== PEOPLE ? `&people=${people}` : ''}`;
}

export const keyOf = ({seed, run = 1, people = PEOPLE}) => `${seed}.${run}.${people}`;

/** The first run number no saved world of this seed and size is using. */
export function nextRun(saved, seed, people) {
  return 1 + saved.filter(w => w.seed === seed && w.people === people).reduce((top, w) => Math.max(top, w.run), 0);
}

/** Saved worlds in IndexedDB: a small "list" entry for each and its save text beside it. Every call fails softly. */
export class WorldStore {
  constructor(name = 'commonworld-worlds') { this.name = name; this.db = null; }
  open() {
    this.db ??= new Promise((resolve, reject) => {
      const req = indexedDB.open(this.name, 1);
      req.onupgradeneeded = () => { req.result.createObjectStore('list', {keyPath: 'key'}); req.result.createObjectStore('text'); };
      req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
    });
    return this.db;
  }
  async run(mode, fn) {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(['list', 'text'], mode), out = fn(tx.objectStore('list'), tx.objectStore('text'));
      tx.oncomplete = () => resolve(out?.result); tx.onerror = tx.onabort = () => reject(tx.error);
    });
  }
  /** Newest first. */
  async list() { try { return (await this.run('readonly', list => list.getAll())).sort((a, b) => b.saved - a.saved); } catch { return []; } }
  async read(key) { try { return (await this.run('readonly', (_, text) => text.get(key))) ?? null; } catch { return null; } }
  async remove(key) { try { await this.run('readwrite', (list, text) => { list.delete(key); text.delete(key); }); } catch {} }
  /** Saves a world, dropping the oldest beyond the limit. False if the browser would not keep it. */
  async write(info, body) {
    try {
      await this.run('readwrite', (list, text) => { list.put(info); text.put(body, info.key); });
      for (const old of (await this.list()).slice(KEEP)) await this.remove(old.key);
      return true;
    } catch { return false; }
  }
}
