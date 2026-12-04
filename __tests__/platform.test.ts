import {DatabaseSync} from 'node:sqlite';
import {sqliteStorage, SqlDb} from '../src/db';
import {TestGateway} from '../src/gateway';
import {makeStore} from '../src/redux';
import {seed, addToBag, placeOrder, addAddress} from '../src/logic';

const nodeDb = (): SqlDb => {
  const d = new DatabaseSync(':memory:');
  return {run: (sql, p = []) => { d.prepare(sql).run(...p); }, all: (sql, p = []) => d.prepare(sql).all(...p) as any[]};
};
const json = (x: unknown) => JSON.parse(JSON.stringify(x));
function withOrder() {
  let d = seed();
  const a = addAddress(d, {label: 'Home', name: 'Sam Example', phone: '+20 100 000 0000', street: '12 Example Street', apt: '', city: 'Cairo', zip: '11511', def: true});
  if (!a.ok) throw new Error(a.error); d = a.data;
  const b = addToBag(d, 'sweat', 'M', 'Cherry'); if (!b.ok) throw new Error(b.error); d = b.data;
  const o = placeOrder(d, {name: 'Sam Example', address: '12 Example Street', city: 'Cairo'} as any, new Date(2026, 10, 28)); if (!o.ok) throw new Error(o.error);
  return o.data;
}
test('sqlite storage round-trips orders, lines and addresses through real tables', async () => {
  const db = nodeDb(); const st = sqliteStorage(db);
  expect(await st.getItem('k')).toBeNull();
  const d = withOrder();
  await st.setItem('k', JSON.stringify(d));
  expect(db.all('SELECT count(*) AS n FROM orders')[0].n).toBe(1);
  expect(db.all('SELECT count(*) AS n FROM order_line')[0].n).toBe(1);
  expect(db.all('SELECT count(*) AS n FROM address')[0].n).toBe(1);
  expect(json(JSON.parse((await st.getItem('k'))!))).toEqual(json(d));
});
test('Expo driver preserves the SQLite tables through its sync method boundary', async () => {
  const db = nodeDb();
  const open = jest.fn(() => ({runSync: db.run, getAllSync: db.all}));
  jest.doMock('expo-sqlite', () => ({openDatabaseSync: open}));
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const {openExpoStorage} = require('../src/db.expo');
  const st = openExpoStorage();
  expect(open).toHaveBeenCalledWith('redthread.db');
  expect(await st.getItem('k')).toBeNull();
  const d = withOrder();
  await st.setItem('k', JSON.stringify(d));
  expect(db.all('SELECT count(*) AS n FROM order_line')[0].n).toBe(1);
  expect(json(JSON.parse((await st.getItem('k'))!))).toEqual(json(d));
});
test('a failed write rolls back', async () => {
  const db = nodeDb(); const st = sqliteStorage(db); const d: any = withOrder();
  await st.setItem('k', JSON.stringify(d));
  await expect(st.setItem('k', JSON.stringify({...d, orders: [{id: 'x', lines: []}]}))).rejects.toBeTruthy();
  expect(db.all('SELECT count(*) AS n FROM orders')[0].n).toBe(1);
});
test('test gateway approves, declines .13, limits and is idempotent', async () => {
  const g = new TestGateway();
  const a = await g.charge({amountMinor: 2500, methodId: 's', idempotencyKey: 'a'});
  expect(a).toEqual({ok: true, ref: 'test_a'});
  expect(await g.charge({amountMinor: 1013, methodId: 's', idempotencyKey: 'b'})).toMatchObject({ok: false, code: 'declined'});
  expect(await g.charge({amountMinor: 600000, methodId: 's', idempotencyKey: 'c'})).toMatchObject({ok: false, code: 'limit'});
  expect(await g.charge({amountMinor: 1, methodId: 's', idempotencyKey: 'a'})).toEqual(a);
});
test('redux store replaces data through a dispatched action', () => {
  const {store, actions} = makeStore();
  store.dispatch(actions.replace({...store.getState().data, seen: true}));
  expect(store.getState().data.seen).toBe(true);
});
