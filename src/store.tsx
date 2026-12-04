import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {Provider as ReduxProvider, useSelector} from 'react-redux';
import {makeStore} from './redux';
import {ChargeResult, PayStage, PaymentGateway, TestGateway} from './gateway';
import {openNativeDb, sqliteStorage} from './db';
import {addAddress, addRecent, clearRecent, addToBag, advance, applyPromo, Data, moveToFavs, NewAddr, placeOrder, removeAddress, Res, seed, setDefaultAddress, setQty, Ship, signIn, signOut, signUp, toggleFav} from './logic';

export const KEY = 'redthread-study.v1';
type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};
type Ctx = {
  d: Data; now: Date; ready: boolean; pay: (total: number, key: string, onStage?: (s: PayStage) => void) => Promise<ChargeResult>; gatewayLabel: string; gatewayKind: 'local' | 'tap';
  signUp: (n: string, e: string, p: string) => string | null; signIn: (e: string, p: string) => string | null; signOut: () => void; markSeen: () => void;
  add: (pid: string, size: string, colour: string) => string | null; qty: (key: string, q: number) => void; fav: (pid: string) => void;
  promo: (c: string) => string | null; order: (s: Ship) => {id?: string; error?: string}; advance: (id: string) => string | null; reset: () => void;
  addAddr: (a: NewAddr) => {id?: string; error?: string}; defAddr: (id: string) => void; rmAddr: (id: string) => void; moveFav: (key: string) => void; recent: (q: string) => void; clearRecent: () => void;
};
const AppCtx = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(AppCtx);

const nativeStore = (): Storage => { try { return sqliteStorage(openNativeDb()); } catch { return AsyncStorage as unknown as Storage; } };

export function Provider({children, clock, storage, initial, gateway}: {children: React.ReactNode; clock?: () => Date; storage?: Storage; initial?: Data; gateway?: PaymentGateway}) {
  const rs = useMemo(() => makeStore(initial), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <ReduxProvider store={rs.store}><Inner rs={rs} clock={clock} storage={storage} initial={initial} gateway={gateway}>{children}</Inner></ReduxProvider>;
}

function Inner({children, clock, storage, initial, gateway, rs}: {children: React.ReactNode; clock?: () => Date; storage?: Storage; initial?: Data; gateway?: PaymentGateway; rs: ReturnType<typeof makeStore>}) {
  // Native: SQLite. Web preview only: AsyncStorage.
  const store = useMemo(() => storage ?? (Platform.OS === 'web' ? (AsyncStorage as unknown as Storage) : nativeStore()), [storage]);
  const clockRef = useRef(clock ?? (() => new Date()));
  const gw = useRef<PaymentGateway>(gateway ?? new TestGateway());
  const d = useSelector((x: {data: Data}) => x.data);
  const ref = useRef(d);
  ref.current = d;
  const [ready, setReady] = useState(false);
  const commit = useCallback((n: Data) => { ref.current = n; rs.store.dispatch(rs.actions.replace(n)); store.setItem(KEY, JSON.stringify(n)).catch(() => {}); }, [store]);
  useEffect(() => {
    store.getItem(KEY).then(v => { if (v) { try { const o = JSON.parse(v); if (o && Array.isArray(o.bag) && Array.isArray(o.orders) && Array.isArray(o.favs)) { const m = {...seed(), ...o, addresses: Array.isArray(o.addresses) ? o.addresses : []}; ref.current = m; rs.store.dispatch(rs.actions.replace(m)); } } catch {} } }).catch(() => {}).finally(() => setReady(true));
  }, [store]);
  const run = (r: Res<string>) => { if (r.ok) { commit(r.data); return null; } return r.error; };
  const api: Ctx = {
    d, now: clockRef.current(), ready, gatewayLabel: gw.current.label, gatewayKind: gw.current.kind,
    pay: (total, key, onStage) => gw.current.charge({amountMinor: Math.round(total * 100), methodId: 'sample', idempotencyKey: key, onStage}),
    signUp: (n, e, p) => run(signUp(ref.current, n, e, p)), signIn: (e, p) => run(signIn(ref.current, e, p)), signOut: () => commit(signOut(ref.current)), markSeen: () => commit({...ref.current, seen: true}),
    add: (pid, s, c) => run(addToBag(ref.current, pid, s, c)), qty: (k, q) => commit(setQty(ref.current, k, q)), fav: pid => commit(toggleFav(ref.current, pid)),
    promo: c => run(applyPromo(ref.current, c)),
    order: s => { const r = placeOrder(ref.current, s, clockRef.current()); if (r.ok) { commit(r.data); return {id: r.value}; } return {error: r.error}; },
    advance: id => run(advance(ref.current, id)), reset: () => commit({...seed(), seen: true}),
    addAddr: a => { const r = addAddress(ref.current, a); if (r.ok) { commit(r.data); return {id: r.value}; } return {error: r.error}; },
    defAddr: id => commit(setDefaultAddress(ref.current, id)), rmAddr: id => commit(removeAddress(ref.current, id)),
    moveFav: k => commit(moveToFavs(ref.current, k)),
    recent: q => commit(addRecent(ref.current, q)), clearRecent: () => commit(clearRecent(ref.current)),
  };
  return <AppCtx.Provider value={api}>{children}</AppCtx.Provider>;
}
