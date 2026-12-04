import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, Platform, StatusBar, View} from 'react-native';
import {Auth, Bag, Checkout, Explore, Favs, List, Onboarding, Orders, OrderDetail, Ordered, Product_, Profile} from './src/screens';
import {Provider, useApp} from './src/store';
import type {Storage} from './src/db';
import {totals} from './src/logic';
import {Linking} from 'react-native';
import {PAYMENT_API_URL} from './src/config';
import {TapGateway} from './src/tapGateway';
import {C, F} from './src/theme';
import {Ic, T, Tap} from './src/ui';

type Route = {n: string; p?: any};
const NATIVE = Platform.OS !== 'web';
const TABS: [string, string, string][] = [['explore', 'explore', 'Explore'], ['list', 'search', 'Search'], ['bag', 'bag', 'Bag'], ['favs', 'heart', 'Favourites'], ['profile', 'user', 'Profile']];
const ROOTS = ['explore', 'list', 'bag', 'favs', 'profile', 'onboarding'];

export function Shell({initial, toast0}: {initial?: Route[]; toast0?: string}) {
  const {d} = useApp();
  const [stack, setStack] = useState<Route[]>(initial ?? [{n: 'onboarding'}]);
  const cur = stack[stack.length - 1];
  const go = (n: string, p?: any) => setStack(s => (ROOTS.includes(n) ? [{n, p}] : [...s, {n, p}]));
  const back = () => setStack(s => (s.length > 1 ? s.slice(0, -1) : [{n: 'explore'}]));
  const enter = useRef(new Animated.Value(1)).current;
  const key = stack.length + cur.n;
  useEffect(() => { enter.setValue(0); Animated.timing(enter, {toValue: 1, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE}).start(); }, [key]); // eslint-disable-line
  const [toast, setToast] = useState(toast0 ?? '');
  const tRef = useRef<any>(null);
  const say = (m: string) => { setToast(m); clearTimeout(tRef.current); tRef.current = setTimeout(() => setToast(''), 2400); };
  useEffect(() => () => clearTimeout(tRef.current), []);
  const nav = {go, back, say};
  let body: React.ReactNode;
  switch (cur.n) {
    case 'signin': body = <Auth {...nav} mode="in" />; break;
    case 'signup': body = <Auth {...nav} mode="up" />; break;
    case 'explore': body = <Explore {...nav} />; break;
    case 'list': body = <List key={JSON.stringify(cur.p ?? {})} {...nav} p={cur.p} />; break;
    case 'product': body = <Product_ {...nav} p={cur.p} />; break;
    case 'bag': body = <Bag {...nav} />; break;
    case 'checkout': body = <Checkout {...nav} />; break;
    case 'ordered': body = <Ordered {...nav} p={cur.p} />; break;
    case 'favs': body = <Favs {...nav} />; break;
    case 'profile': body = <Profile {...nav} />; break;
    case 'orders': body = <Orders {...nav} />; break;
    case 'order': body = <OrderDetail {...nav} p={cur.p} />; break;
    default: body = <Onboarding {...nav} />;
  }
  const tabOn = ['explore', 'list', 'bag', 'favs', 'profile'].includes(cur.n);
  const count = totals(d).count;
  return (
    <View style={{flex: 1, backgroundColor: C.cream}}>
      <StatusBar barStyle="dark-content" />
      <Animated.View style={{flex: 1, opacity: enter}}>{body}</Animated.View>
      {toast ? <View pointerEvents="none" accessibilityRole="alert" style={{position: 'absolute', left: 24, right: 24, bottom: tabOn ? 92 : 28, backgroundColor: C.ink, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 16}}><T style={{color: '#fff', fontFamily: F.med}}>{toast}</T></View> : null}
      {tabOn ? (
        <View style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 74, backgroundColor: C.card, borderTopWidth: 1, borderColor: C.line, flexDirection: 'row', paddingTop: 8}}>
          {TABS.map(([r, ic, label]) => {
            const on = cur.n === r;
            return (
              <Tap key={r} onPress={() => go(r)} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{selected: on}} style={{flex: 1, alignItems: 'center'}}>
                <View style={{width: 46, height: 30, borderRadius: 15, backgroundColor: on ? C.red : 'transparent', alignItems: 'center', justifyContent: 'center'}}>
                  <Ic n={ic} c={on ? 'w' : 'k'} s={20} />
                  {r === 'bag' && count > 0 ? <View style={{position: 'absolute', right: 2, top: -4, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: on ? C.cream : C.red, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4}}><T style={{fontSize: 11, fontFamily: F.bold, color: on ? C.red : '#fff'}}>{count}</T></View> : null}
                </View>
                <T style={{fontSize: 11, fontFamily: on ? F.bold : F.med, color: on ? C.red : C.grey, marginTop: 3}}>{label}</T>
              </Tap>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
const gateway = PAYMENT_API_URL ? new TapGateway({baseUrl: PAYMENT_API_URL, openUrl: u => Linking.openURL(u)}) : undefined;
export default function App({storage}: {storage: Storage}) { return <Provider gateway={gateway} storage={storage}><Shell /></Provider>; }
