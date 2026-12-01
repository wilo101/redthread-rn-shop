// SQLite persistence. Orders (with their lines) and addresses are real tables; the rest is key/value rows.
// The native module is required lazily so Jest can inject Node SQLite. The SQLite file is not encrypted.
type P = (string | number | null)[];
export type SqlDb = {run(sql: string, params?: P): void; all(sql: string, params?: P): Record<string, any>[]};
export type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};

export function openNativeDb(): SqlDb {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const {open} = require('@op-engineering/op-sqlite');
  const db = open({name: 'redthread.db'});
  return {run: (sql, p) => { db.executeSync(sql, p); }, all: (sql, p) => (db.executeSync(sql, p).rows ?? []) as Record<string, any>[]};
}
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS orders (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, subtotal REAL NOT NULL, shipping REAL NOT NULL, discount REAL NOT NULL, total REAL NOT NULL, placed_at TEXT NOT NULL, stage INTEGER NOT NULL, ship TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS order_line (order_id TEXT NOT NULL, pos INTEGER NOT NULL, pid TEXT NOT NULL, size TEXT NOT NULL, colour TEXT NOT NULL, qty INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS address (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, body TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
];
const KV = ['user', 'in', 'seen', 'favs', 'bag', 'promo', 'seq', 'recent'];

export function sqliteStorage(db: SqlDb): Storage {
  SCHEMA.forEach(s => db.run(s));
  return {
    async getItem() {
      const kv = db.all('SELECT k, v FROM kv');
      if (kv.length === 0) return null;
      const o: Record<string, any> = {};
      kv.forEach(r => { o[r.k] = JSON.parse(String(r.v)); });
      if (o.recent === null) delete o.recent; // optional field: stored as null, restored as absent
      o.orders = db.all('SELECT id,subtotal,shipping,discount,total,placed_at,stage,ship FROM orders ORDER BY pos').map(r => ({
        id: r.id, subtotal: Number(r.subtotal), shipping: Number(r.shipping), discount: Number(r.discount), total: Number(r.total), placedAt: r.placed_at, stage: Number(r.stage), ship: JSON.parse(r.ship),
        lines: db.all('SELECT pid,size,colour,qty FROM order_line WHERE order_id = ? ORDER BY pos', [r.id]).map(l => ({pid: l.pid, size: l.size, colour: l.colour, qty: Number(l.qty)})),
      }));
      o.addresses = db.all('SELECT body FROM address ORDER BY pos').map(r => JSON.parse(String(r.body)));
      return JSON.stringify(o);
    },
    async setItem(_k, value) {
      const d = JSON.parse(value);
      db.run('BEGIN');
      try {
        ['orders', 'order_line', 'address', 'kv'].forEach(t => db.run('DELETE FROM ' + t));
        d.orders.forEach((o: any, i: number) => {
          db.run('INSERT INTO orders (pos,id,subtotal,shipping,discount,total,placed_at,stage,ship) VALUES (?,?,?,?,?,?,?,?,?)', [i, o.id, o.subtotal, o.shipping, o.discount, o.total, o.placedAt, o.stage, JSON.stringify(o.ship)]);
          o.lines.forEach((l: any, j: number) => db.run('INSERT INTO order_line (order_id,pos,pid,size,colour,qty) VALUES (?,?,?,?,?,?)', [o.id, j, l.pid, l.size, l.colour, l.qty]));
        });
        d.addresses.forEach((a: any, i: number) => db.run('INSERT INTO address (pos,id,body) VALUES (?,?,?)', [i, a.id, JSON.stringify(a)]));
        KV.forEach(k => db.run('INSERT INTO kv (k,v) VALUES (?,?)', [k, JSON.stringify(d[k] === undefined ? null : d[k])]));
        db.run('COMMIT');
      } catch (e) { db.run('ROLLBACK'); throw e; }
    },
  };
}
