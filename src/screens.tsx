import React, {useRef, useState} from 'react';
import {ScrollView, TextInput, useWindowDimensions, View} from 'react-native';
import {byId, CATS, COLOUR_FILTER, Filter, filterCount, filterProducts, firstName, KINDS, lineKey, money, noFilter, PRODUCTS, Product, SIZES, STAGES, totals, validateAddr, validateShip, shipFromAddr, FREE_SHIP, PROMO, SHIP} from './logic';
import {useApp} from './store';
import {C, F} from './theme';
import {Btn, Circle, Field, H, Ic, Msg, Photo, Pill, row, Sim, T, Tap} from './ui';

export type Nav = {go: (n: string, p?: any) => void; back: () => void; say: (m: string) => void};
const PAD = {paddingTop: 54, paddingBottom: 112, paddingHorizontal: 18};
const CAT_PHOTO: Record<string, string> = {Men: 'leather', Women: 'sweat', Kids: '', Winter: 'hood'};
const Top = ({title, back, right}: {title?: string; back?: () => void; right?: React.ReactNode}) => (
  <View style={{...row, justifyContent: 'space-between', marginBottom: 14, minHeight: 40}}>
    {back ? <Circle size={40} onPress={back} label="Back"><Ic n="back" s={18} /></Circle> : <View style={{width: 40}} />}
    {title ? <T style={{fontFamily: F.bold, fontSize: 16}}>{title}</T> : null}
    {right ?? <View style={{width: 40}} />}
  </View>
);
const Sec = ({t, onAll}: {t: string; onAll?: () => void}) => (
  <View style={{...row, justifyContent: 'space-between', marginTop: 22, marginBottom: 10}}>
    <H size={19}>{t}</H>
    {onAll ? <Tap onPress={onAll} accessibilityRole="button" accessibilityLabel={`See all ${t}`}><View style={row}><T style={{fontFamily: F.semi, color: C.red, fontSize: 13}}>View all</T><Ic n="chev" c="r" s={12} /></View></Tap> : null}
  </View>
);
function Card({p, w, nav}: {p: Product; w: number; nav: Nav}) {
  const {d, fav} = useApp(); const on = d.favs.includes(p.id);
  return (
    <View style={{width: w, marginBottom: 16}}>
      <Tap onPress={() => nav.go('product', {id: p.id})} accessibilityRole="button" accessibilityLabel={`${p.name}, ${money(p.price)}`}>
        <View style={{width: w, height: w, borderRadius: w / 2, backgroundColor: p.tint, padding: 5}}>
          <Photo id={p.id} round style={{width: w - 10, height: w - 10}} />
        </View>
        <T style={{fontFamily: F.bold, fontSize: 13, marginTop: 8, textTransform: 'uppercase'}} numberOfLines={1}>{p.name}</T>
        <View style={{...row, justifyContent: 'space-between'}}>
          <T style={{fontFamily: F.med, color: C.grey, fontSize: 13}}>{money(p.price)}{p.isNew ? '  ·  New' : ''}</T>
        </View>
      </Tap>
      <Tap onPress={() => fav(p.id)} accessibilityRole="button" accessibilityLabel={on ? `Remove ${p.name} from favourites` : `Save ${p.name} to favourites`} style={{position: 'absolute', right: 2, top: 2, width: 36, height: 36, borderRadius: 18, backgroundColor: C.card, alignItems: 'center', justifyContent: 'center'}}>
        <Ic n={on ? 'heartf' : 'heart'} c="r" s={18} />
      </Tap>
    </View>
  );
}
function Grid({items, nav}: {items: Product[]; nav: Nav}) {
  const {width} = useWindowDimensions(); const w = Math.floor((Math.min(width, 520) - 36 - 14) / 2);
  return <View style={{flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between'}}>{items.map(p => <Card key={p.id} p={p} w={w} nav={nav} />)}</View>;
}
const Empty = ({title, body, cta, onCta}: {title: string; body: string; cta?: string; onCta?: () => void}) => (
  <View style={{alignItems: 'center', paddingVertical: 36, paddingHorizontal: 10}}>
    <H size={22} style={{textAlign: 'center'}}>{title}</H>
    <T style={{color: C.grey, textAlign: 'center', marginTop: 8, marginBottom: 16}}>{body}</T>
    {cta ? <Btn label={cta} onPress={onCta} style={{paddingHorizontal: 28}} /> : null}
  </View>
);

export function Onboarding({go}: Nav) {
  const {d, markSeen} = useApp(); const {height} = useWindowDimensions();
  return (
    <View style={{flex: 1, backgroundColor: C.red}}>
      <ScrollView contentContainerStyle={{flexGrow: 1, paddingTop: 48, paddingBottom: 28, paddingHorizontal: 22}} showsVerticalScrollIndicator={false}>
        <View style={{...row, justifyContent: 'space-between'}}>
          <T style={{fontFamily: F.dispX, color: C.cream, fontSize: 20, letterSpacing: 0}}>REDTHREAD</T>
          <T style={{fontFamily: F.semi, color: C.cream, fontSize: 12}} numberOfLines={1}>STUDY</T>
        </View>
        <View style={{alignSelf: 'center', marginTop: 18, borderRadius: 34, overflow: 'hidden', borderWidth: 4, borderColor: C.cream, width: 230, height: Math.min(300, Math.max(190, height * 0.34))}}>
          <Photo id="hero" style={{width: 230, height: Math.min(300, Math.max(190, height * 0.34))}} />
        </View>
        <View style={{backgroundColor: C.cream, borderRadius: 26, padding: 20, marginTop: -26}}>
          <H size={22} style={{textAlign: 'center'}}>Find pieces you will actually wear</H>
          <T style={{textAlign: 'center', color: C.grey, marginTop: 10, marginBottom: 16}}>Explore streetwear picks, save what you love and check out in a few taps.</T>
          <Btn label="Get Started" onPress={() => { markSeen(); go('signup'); }} />
          <Tap onPress={() => { markSeen(); go('signin'); }} accessibilityRole="button" accessibilityLabel="I already have an account" style={{alignItems: 'center', paddingTop: 14, paddingBottom: 4}}>
            <T style={{fontFamily: F.semi, color: C.red}}>I already have an account</T>
          </Tap>
          <Tap onPress={() => { markSeen(); go('explore'); }} accessibilityRole="button" accessibilityLabel="Just browse" style={{alignItems: 'center', paddingTop: 10}}>
            <T style={{fontFamily: F.semi, color: C.grey}}>Just browse</T>
          </Tap>
        </View>
        <View style={{marginTop: 12}}><Sim /></View>
      </ScrollView>
    </View>
  );
}

export function Auth({go, back, mode, say}: Nav & {mode: 'in' | 'up'}) {
  const app = useApp(); const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [err, setErr] = useState('');
  const up = mode === 'up';
  const submit = () => {
    const e = up ? app.signUp(name, email, pw) : app.signIn(email, pw);
    if (e) { setErr(e); return; }
    say(up ? 'Account created on this device.' : 'Signed in.'); go('explore');
  };
  return (
    <View style={{flex: 1, backgroundColor: C.cream}}>
      <ScrollView contentContainerStyle={{paddingBottom: 40}} keyboardShouldPersistTaps="handled">
        <View style={{backgroundColor: C.red, paddingTop: 50, paddingHorizontal: 20, paddingBottom: 26, borderBottomLeftRadius: 30, borderBottomRightRadius: 30}}>
          <Circle size={40} onPress={back} label="Back"><Ic n="back" s={18} /></Circle>
          <View style={{...row, justifyContent: 'center', marginTop: 4, marginBottom: 14}}>
            {['denim', 'sweat', 'hood'].map((id, i) => <View key={id} style={{marginLeft: i ? -16 : 0, borderWidth: 3, borderColor: C.cream, borderRadius: 36}}><Photo id={id} round style={{width: 64, height: 64}} /></View>)}
          </View>
          <H size={25} color={C.cream}>{up ? 'Join the club' : 'Good to see you again'}</H>
          <T style={{color: C.cream, marginTop: 6}}>{up ? 'Make an account on this device to save favourites and orders.' : 'Sign in with the account you made on this device.'}</T>
        </View>
        <View style={{padding: 20}}>
          {up ? <Field label="Full name" value={name} onChange={setName} placeholder="Sam Rivera" testID="name" /> : null}
          <Field label="Email" value={email} onChange={setEmail} placeholder="you@example.com" keyboard="email-address" testID="email" />
          <Field label="Password" value={pw} onChange={setPw} secure placeholder="At least 8 characters" testID="pw" />
          {err ? <View style={{marginBottom: 12}}><Msg text={err} /></View> : null}
          <Btn label={up ? 'Create account' : 'Sign in'} onPress={submit} />
          <Tap onPress={() => go(up ? 'signin' : 'signup')} accessibilityRole="button" accessibilityLabel={up ? 'Sign in instead' : 'Create an account instead'} style={{alignItems: 'center', paddingVertical: 14}}>
            <T style={{fontFamily: F.semi, color: C.red}}>{up ? 'Already have an account? Sign in' : 'New here? Join the club'}</T>
          </Tap>
          <Sim text="Accounts live only on this device. The password is hashed locally and never sent anywhere. There is no password reset." />
        </View>
      </ScrollView>
    </View>
  );
}

function FeaturedCard({p, nav}: {p: Product; nav: Nav}) {
  const {add} = useApp(); const [size, setSize] = useState(''); const [err, setErr] = useState('');
  const colour = p.colours[0].name;
  const go = () => { const e = add(p.id, size, colour); if (e) { setErr(e); return; } setErr(''); nav.say(`${p.name} added to your bag.`); };
  return (
    <View testID={`featured-${p.id}`} style={{width: 250, marginRight: 14, backgroundColor: C.white, borderRadius: 24, borderWidth: 1.5, borderColor: C.line, padding: 14}}>
      <Tap onPress={() => nav.go('product', {id: p.id})} accessibilityRole="button" accessibilityLabel={`Open ${p.name}`}>
        <View style={{alignSelf: 'center', width: 150, height: 150, borderRadius: 75, backgroundColor: p.tint, padding: 5}}><Photo id={p.id} round style={{width: 140, height: 140}} /></View>
        <T style={{fontFamily: F.bold, fontSize: 14, marginTop: 10, textTransform: 'uppercase'}} numberOfLines={1}>{p.name}</T>
        <T style={{color: C.grey, marginTop: 2}}>{`${money(p.price)} · ${colour}`}</T>
      </Tap>
      <View style={{...row, flexWrap: 'wrap', gap: 6, marginTop: 10}}>
        {p.sizes.map(z => <Pill key={z} label={z} on={size === z} disabled={p.soldOut.includes(z)} strike={p.soldOut.includes(z)} onPress={() => { setSize(z); setErr(''); }} />)}
      </View>
      {err ? <Msg text={err} /> : null}
      <Btn label="Add to bag" onPress={go} style={{marginTop: 10}} />
    </View>
  );
}

export function Explore(nav: Nav) {
  const {d} = useApp(); const [cat, setCat] = useState('');
  const items = cat ? filterProducts({...noFilter(), cat}) : PRODUCTS;
  const news = PRODUCTS.filter(p => p.isNew);
  return (
    <ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false}>
      <View style={{...row, justifyContent: 'space-between'}}>
        <T style={{fontFamily: F.semi, color: C.grey}}>{d.in && d.user ? `Hi, ${firstName(d.user.name)}` : 'Welcome'}</T>
        <T style={{fontFamily: F.dispX, color: C.red, fontSize: 15}}>REDTHREAD</T>
      </View>
      <H size={34} style={{marginTop: 6}}>Dress for the week.</H>
      <Tap onPress={() => nav.go('list', {focus: true})} accessibilityRole="button" accessibilityLabel="Search" style={{...row, height: 48, borderRadius: 24, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 16, marginTop: 14}}>
        <Ic n="search" c="g" s={18} /><T style={{marginLeft: 10, color: C.grey}}>Search for pieces</T>
      </Tap>
      <View style={{...row, justifyContent: 'space-between', marginTop: 18}}>
        {CATS.map(c => (
          <Tap key={c} onPress={() => setCat(cat === c ? '' : c)} accessibilityRole="button" accessibilityLabel={c} accessibilityState={{selected: cat === c}} style={{alignItems: 'center', width: 76}}>
            <View style={{width: 68, height: 68, borderRadius: 34, backgroundColor: cat === c ? C.red : C.pink, alignItems: 'center', justifyContent: 'center'}}>
              {CAT_PHOTO[c] ? <Photo id={CAT_PHOTO[c]} round style={{width: 60, height: 60}} /> : <T style={{fontFamily: F.dispX, fontSize: 22, color: cat === c ? C.cream : C.red}}>K</T>}
            </View>
            <T style={{fontFamily: cat === c ? F.bold : F.semi, fontSize: 13, marginTop: 6, color: cat === c ? C.red : C.ink}}>{c}</T>
          </Tap>
        ))}
      </View>
      {cat ? (
        <>
          <Sec t={`${cat === 'Men' ? "The men's wall" : cat === 'Women' ? "The women's wall" : cat === 'Winter' ? 'Winter layers' : 'Kids'}`} />
          {items.length ? <Grid items={items} nav={nav} /> : <Empty title="Kids is not stocked" body="This study build has no licensed kids photography, so the Kids range is empty on purpose." />}
        </>
      ) : (
        <>
          <Sec t="Featured" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingRight: 8}}>
            {news.slice(0, 4).map(p => <FeaturedCard key={p.id} p={p} nav={nav} />)}
          </ScrollView>
          <Sec t="New in" onAll={() => nav.go('list', {onlyNew: true})} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingRight: 8}}>
            {news.map(p => <View key={p.id} style={{marginRight: 14}}><Card p={p} w={150} nav={nav} /></View>)}
          </ScrollView>
          <Sec t="Shop by" />
          {KINDS.map(k => (
            <Tap key={k} onPress={() => nav.go('list', {kind: k})} accessibilityRole="button" accessibilityLabel={k} style={{...row, justifyContent: 'space-between', paddingVertical: 14, borderTopWidth: 1, borderColor: C.line}}>
              <View><T style={{fontFamily: F.bold, fontSize: 15, textTransform: 'uppercase'}}>{k}</T><T style={{color: C.grey, fontSize: 12}}>{}</T></View>
              <Ic n="chev" c="r" s={16} />
            </Tap>
          ))}
          <Sec t="Everything" />
          <Grid items={PRODUCTS} nav={nav} />
        </>
      )}
    </ScrollView>
  );
}

function FilterSheet({f, set, close, count}: {f: Filter; set: (f: Filter) => void; close: () => void; count: number}) {
  const [x, setX] = useState<Filter>(f);
  const n = filterProducts({...x, cat: f.cat, kind: f.kind, q: f.q}).length;
  const tog = (arr: string[], v: string) => (arr.includes(v) ? arr.filter(a => a !== v) : [...arr, v]);
  const step = (k: 'min' | 'max', dlt: number) => setX(s => { const v = Math.max(0, Math.min(200, s[k] + dlt)); return k === 'min' ? {...s, min: Math.min(v, s.max - 10)} : {...s, max: Math.max(v, s.min + 10)}; });
  const Stepper = ({k, label}: {k: 'min' | 'max'; label: string}) => (
    <View style={{...row, flex: 1, justifyContent: 'space-between', backgroundColor: C.white, borderRadius: 14, padding: 6, borderWidth: 1.5, borderColor: C.line}}>
      <Circle size={34} onPress={() => step(k, -10)} label={`Decrease ${label} price`}><Ic n="minus" s={14} /></Circle>
      <View style={{alignItems: 'center'}}><T style={{fontSize: 11, color: C.grey}}>{label}</T><T style={{fontFamily: F.bold}}>{`$${x[k]}${k === 'max' && x.max >= 200 ? '+' : ''}`}</T></View>
      <Circle size={34} onPress={() => step(k, 10)} label={`Increase ${label} price`}><Ic n="plus" s={14} /></Circle>
    </View>
  );
  return (
    <View style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(28,12,14,0.55)', justifyContent: 'flex-end', paddingBottom: 74}}>
      <View style={{backgroundColor: C.cream, borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: '100%'}}>
        <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 16}}>
          <View style={{...row, justifyContent: 'space-between'}}><H size={24}>Narrow it down.</H><Circle size={36} onPress={close} label="Close filters"><Ic n="close" s={14} /></Circle></View>
          <T style={{fontFamily: F.bold, marginTop: 14, marginBottom: 8}}>Size</T>
          <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>{SIZES.map(s => <Pill key={s} label={s} on={x.sizes.includes(s)} onPress={() => setX({...x, sizes: tog(x.sizes, s)})} />)}</View>
          <T style={{fontFamily: F.bold, marginTop: 16, marginBottom: 8}}>Price range</T>
          <View style={{...row, gap: 10}}><Stepper k="min" label="From" /><Stepper k="max" label="To" /></View>
          <T style={{fontFamily: F.bold, marginTop: 16, marginBottom: 8}}>Colour</T>
          <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 12}}>
            {COLOUR_FILTER.map(c => {
              const on = x.colours.includes(c.name);
              return (
                <Tap key={c.name} onPress={() => setX({...x, colours: tog(x.colours, c.name)})} accessibilityRole="button" accessibilityLabel={`Colour ${c.name}`} accessibilityState={{selected: on}} style={{width: 40, height: 40, borderRadius: 20, borderWidth: on ? 3 : 1.5, borderColor: on ? C.red : C.line, padding: 3}}>
                  <View style={{flex: 1, borderRadius: 16, backgroundColor: c.hex, borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)'}} />
                </Tap>
              );
            })}
          </View>
          {x.colours.length ? <T style={{fontSize: 12, color: C.grey, marginTop: 6}}>{x.colours.join(', ')}</T> : null}
          <View style={{...row, justifyContent: 'space-between', marginTop: 16}}>
            <T style={{fontFamily: F.bold}}>In stock only</T>
            <Pill label={x.inStock ? 'On' : 'Off'} on={x.inStock} onPress={() => setX({...x, inStock: !x.inStock})} />
          </View>
          <View style={{...row, justifyContent: 'space-between', marginTop: 10}}>
            <T style={{fontFamily: F.bold}}>New in only</T>
            <Pill label={x.onlyNew ? 'On' : 'Off'} on={x.onlyNew} onPress={() => setX({...x, onlyNew: !x.onlyNew})} />
          </View>
        </ScrollView>
        <View style={{...row, gap: 10, padding: 16, paddingTop: 4}}>
          <Btn label="Clear" ghost onPress={() => setX({...noFilter(), cat: f.cat, kind: f.kind, q: f.q})} style={{flex: 1}} />
          <Btn label={`Show ${n} item${n === 1 ? '' : 's'}`} onPress={() => { set(x); close(); }} style={{flex: 2}} disabled={count < 0} />
        </View>
      </View>
    </View>
  );
}

export function List(nav: Nav & {p?: any}) {
  const p = nav.p ?? {};
  const [f, setF] = useState<Filter>({...noFilter(), kind: p.kind, cat: p.cat, onlyNew: !!p.onlyNew, q: ''});
  const [open, setOpen] = useState(!!p.sheet);
  const app = useApp();
  const showSuggest = !(f.q ?? '').trim() && !f.kind && !f.cat && !f.onlyNew && filterCount(f) === 0;
  const items = filterProducts(f); const nf = filterCount(f);
  const title = f.kind ?? f.cat ?? (f.onlyNew ? 'New in' : 'Search');
  return (
    <View style={{flex: 1}}>
      <ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <H size={28}>{title === 'Search' ? 'Search.' : `${title}.`}</H>
        <View style={{...row, gap: 10, marginTop: 12}}>
          <View style={{...row, flex: 1, height: 48, borderRadius: 24, backgroundColor: C.white, borderWidth: 1.5, borderColor: C.line, paddingHorizontal: 14}}>
            <Ic n="search" c="g" s={18} />
            <FieldInline value={f.q ?? ''} onChange={q => setF({...f, q})} onSubmit={() => app.recent(f.q ?? '')} />
          </View>
          <Tap onPress={() => setOpen(true)} accessibilityRole="button" accessibilityLabel={nf ? `Filters, ${nf} active` : 'Filters'} style={{width: 48, height: 48, borderRadius: 24, backgroundColor: nf ? C.red : C.white, borderWidth: 1.5, borderColor: nf ? C.red : C.line, alignItems: 'center', justifyContent: 'center'}}>
            <Ic n="controls" c={nf ? 'w' : 'k'} s={20} />
          </Tap>
        </View>
        {showSuggest ? (
          <View style={{marginTop: 14}}>
            {(app.d.recent ?? []).length ? (
              <View>
                <View style={{...row, justifyContent: 'space-between'}}>
                  <T style={{fontFamily: F.bold}}>Recently searched</T>
                  <Tap onPress={() => app.clearRecent()} accessibilityRole="button" accessibilityLabel="Clear recent searches"><T style={{color: C.red, fontFamily: F.semi}}>Clear</T></Tap>
                </View>
                <View style={{...row, flexWrap: 'wrap', gap: 8, marginTop: 8}}>
                  {(app.d.recent ?? []).map(r => (
                    <Tap key={r} onPress={() => setF({...f, q: r})} accessibilityRole="button" accessibilityLabel={`Search ${r}`} style={{paddingHorizontal: 14, height: 36, borderRadius: 18, borderWidth: 1.5, borderColor: C.line, backgroundColor: C.white, justifyContent: 'center'}}><T>{r}</T></Tap>
                  ))}
                </View>
              </View>
            ) : null}
            <T style={{fontFamily: F.bold, marginTop: 14}}>Browse by type</T>
            <View style={{...row, flexWrap: 'wrap', gap: 8, marginTop: 8}}>
              {KINDS.map(k => (
                <Tap key={k} onPress={() => setF({...f, kind: k})} accessibilityRole="button" accessibilityLabel={`Browse ${k}`} style={{paddingHorizontal: 14, height: 36, borderRadius: 18, backgroundColor: C.pink, justifyContent: 'center'}}><T style={{color: C.ink}}>{k}</T></Tap>
              ))}
            </View>
            <T style={{color: C.grey, fontSize: 12, marginTop: 8}}>These are the catalogue's own types, not live trends.</T>
          </View>
        ) : null}
        <T style={{color: C.grey, marginTop: 12, marginBottom: 12, fontFamily: F.med}} accessibilityRole="text">{`${items.length} result${items.length === 1 ? '' : 's'}${nf ? ` · ${nf} filter${nf === 1 ? '' : 's'}` : ''}`}</T>
        {items.length ? <Grid items={items} nav={nav} /> : <Empty title="Nothing matches" body="Try a different word or loosen a filter." cta="Clear search and filters" onCta={() => setF({...noFilter(), kind: undefined, cat: undefined, q: ''})} />}
      </ScrollView>
      {open ? <FilterSheet f={f} set={setF} close={() => setOpen(false)} count={items.length} /> : null}
    </View>
  );
}
const FieldInline = ({value, onChange, onSubmit}: {value: string; onChange: (s: string) => void; onSubmit?: () => void}) => (
  <TextInput testID="search" returnKeyType="search" onSubmitEditing={onSubmit} accessibilityLabel="Search" value={value} onChangeText={onChange} placeholder="Search for pieces" placeholderTextColor="#8A7577" style={{flex: 1, marginLeft: 10, fontFamily: F.reg, fontSize: 15, color: C.ink, height: 46}} />
);

export function Product_({go, back, say, p}: Nav & {p: {id: string}}) {
  const {d, add, fav} = useApp(); const pr = byId(p.id); const {width} = useWindowDimensions();
  const [size, setSize] = useState(''); const [colour, setColour] = useState(pr.colours[0].name); const [err, setErr] = useState('');
  const on = d.favs.includes(pr.id); const w = Math.min(width, 520); const more = PRODUCTS.filter(x => x.cat === pr.cat && x.id !== pr.id).slice(0, 6);
  const submit = () => { const e = add(pr.id, size, colour); if (e) { setErr(e); return; } setErr(''); say(`${pr.name} added to your bag.`); };
  return (
    <ScrollView contentContainerStyle={{paddingBottom: 40}} showsVerticalScrollIndicator={false}>
      <View style={{backgroundColor: pr.tint}}>
        <Photo id={pr.id} style={{width: w, height: w * 1.1}} />
        <View style={{position: 'absolute', top: 50, left: 18}}><Circle size={40} onPress={back} label="Back"><Ic n="back" s={18} /></Circle></View>
        <View style={{position: 'absolute', top: 50, right: 18}}><Circle size={40} onPress={() => fav(pr.id)} label={on ? 'Remove from favourites' : 'Save to favourites'}><Ic n={on ? 'heartf' : 'heart'} c="r" s={20} /></Circle></View>
      </View>
      <View style={{padding: 20, marginTop: -22, backgroundColor: C.cream, borderTopLeftRadius: 26, borderTopRightRadius: 26}}>
        <T style={{color: C.grey, fontFamily: F.semi, fontSize: 12, textTransform: 'uppercase'}}>{pr.cat} · {pr.kind}{pr.isNew ? ' · New in' : ''}</T>
        <H size={26} style={{marginTop: 4}}>{pr.name}</H>
        <T style={{fontFamily: F.bold, fontSize: 22, marginTop: 6}}>{money(pr.price)}</T>
        <T style={{color: C.grey, marginTop: 8}}>{pr.blurb}</T>
        <T style={{fontFamily: F.bold, marginTop: 18, marginBottom: 8}}>Colour: <T style={{fontFamily: F.reg}}>{colour}</T></T>
        <View style={{...row, gap: 12}}>
          {pr.colours.map(c => (
            <Tap key={c.name} onPress={() => setColour(c.name)} accessibilityRole="button" accessibilityLabel={`Colour ${c.name}`} accessibilityState={{selected: colour === c.name}} style={{width: 40, height: 40, borderRadius: 20, borderWidth: colour === c.name ? 3 : 1.5, borderColor: colour === c.name ? C.red : C.line, padding: 3}}>
              <View style={{flex: 1, borderRadius: 16, backgroundColor: c.hex, borderWidth: 1, borderColor: 'rgba(0,0,0,0.12)'}} />
            </Tap>
          ))}
        </View>
        {colour !== pr.colours[0].name ? <T style={{fontSize: 12, color: C.grey, marginTop: 6}}>The photo shows {pr.colours[0].name}. Other colours are options only in this study build.</T> : null}
        <T style={{fontFamily: F.bold, marginTop: 18, marginBottom: 8}}>Size</T>
        <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
          {pr.sizes.map(s => <Pill key={s} label={s} on={size === s} disabled={pr.soldOut.includes(s)} strike={pr.soldOut.includes(s)} onPress={() => { setSize(s); setErr(''); }} />)}
        </View>
        {pr.soldOut.length ? <T style={{fontSize: 12, color: C.grey, marginTop: 6}}>Struck-through sizes are sold out.</T> : null}
        {err ? <View style={{marginTop: 12}}><Msg text={err} /></View> : null}
        <Btn label="Add to bag" onPress={submit} style={{marginTop: 18}} />
        <Btn label="Go to bag" ghost onPress={() => go('bag')} style={{marginTop: 10}} />
        <Sec t="More like this" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {more.map(m => <View key={m.id} style={{marginRight: 14}}><Card p={m} w={140} nav={{go: (n, q) => go(n, q), back, say}} /></View>)}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

export function Bag({go, say}: Nav) {
  const {d, qty, promo, moveFav} = useApp(); const t = totals(d); const [code, setCode] = useState(''); const [msg, setMsg] = useState<{t: string; ok: boolean} | null>(null);
  if (!d.bag.length) return <ScrollView contentContainerStyle={PAD}><H size={30}>Your bag.</H><Empty title="Your bag is empty" body="Nothing here yet. Find something you love." cta="Start exploring" onCta={() => go('explore')} /></ScrollView>;
  return (
    <ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <H size={30}>Your picks.</H>
      <T style={{color: C.grey, marginTop: 4, marginBottom: 12}}>{t.count} item{t.count === 1 ? '' : 's'} in your bag</T>
      {d.bag.map(l => {
        const p = byId(l.pid); const k = lineKey(l);
        return (
          <View key={k} style={{...row, backgroundColor: C.card, borderRadius: 18, padding: 10, marginBottom: 10, borderWidth: 1, borderColor: C.line}}>
            <Tap onPress={() => go('product', {id: p.id})} accessibilityRole="button" accessibilityLabel={`Open ${p.name}`}><Photo id={p.id} round style={{width: 72, height: 72}} /></Tap>
            <View style={{flex: 1, marginLeft: 12}}>
              <T style={{fontFamily: F.bold, textTransform: 'uppercase', fontSize: 13}} numberOfLines={1}>{p.name}</T>
              <T style={{color: C.grey, fontSize: 12}}>{l.size} · {l.colour}</T>
              <T style={{fontFamily: F.bold, marginTop: 2}}>{money(p.price * l.qty)}</T>
              <Tap onPress={() => moveFav(k)} accessibilityRole="button" accessibilityLabel={`Move ${p.name} to wishlist`}><T style={{color: C.red, fontFamily: F.bold, fontSize: 12, marginTop: 2}}>Move to wishlist</T></Tap>
            </View>
            <View style={{...row, gap: 6}}>
              <Circle size={32} onPress={() => qty(k, l.qty - 1)} label={l.qty === 1 ? `Remove ${p.name}` : `Fewer ${p.name}`}><Ic n={l.qty === 1 ? 'trash' : 'minus'} s={14} /></Circle>
              <T style={{fontFamily: F.bold, width: 18, textAlign: 'center'}}>{l.qty}</T>
              <Circle size={32} onPress={() => qty(k, l.qty + 1)} label={`More ${p.name}`}><Ic n="plus" s={14} /></Circle>
            </View>
          </View>
        );
      })}
      <View style={{...row, gap: 8, marginTop: 8}}>
        <View style={{flex: 1}}><Field label="Promo code" value={code} onChange={setCode} placeholder={`Try ${PROMO.code}`} testID="promo" /></View>
        <Btn label="Apply" onPress={() => { const e = promo(code); setMsg(e ? {t: e, ok: false} : {t: `${PROMO.pct}% off applied.`, ok: true}); }} style={{width: 90, marginTop: 8}} />
      </View>
      {msg ? <Msg text={msg.t} ok={msg.ok} /> : null}
      <View style={{backgroundColor: C.red, borderRadius: 22, padding: 18, marginTop: 14}}>
        <Line l="Subtotal" v={money(t.subtotal)} />
        {t.discount ? <Line l={`Promo ${PROMO.code}`} v={`-${money(t.discount)}`} /> : null}
        <Line l="Shipping" v={t.shipping ? money(t.shipping) : 'Free'} />
        <View style={{height: 1, backgroundColor: 'rgba(255,246,232,0.5)', marginVertical: 8}} />
        <Line l="Total" v={money(t.total)} big />
        <T style={{color: C.cream, fontSize: 12, marginTop: 6}}>{t.shipping ? `Free shipping from ${money(FREE_SHIP)}. Otherwise ${money(SHIP)}.` : 'Free shipping applied.'}</T>
      </View>
      <Btn label="Continue to checkout" onPress={() => go('checkout')} style={{marginTop: 14}} />
    </ScrollView>
  );
}
const Line = ({l, v, big}: {l: string; v: string; big?: boolean}) => (
  <View style={{...row, justifyContent: 'space-between', marginVertical: 2}}>
    <T style={{color: C.cream, fontFamily: big ? F.bold : F.med, fontSize: big ? 18 : 14}}>{l}</T>
    <T style={{color: '#fff', fontFamily: big ? F.dispX : F.bold, fontSize: big ? 20 : 14}}>{v}</T>
  </View>
);

export function Checkout({go, back}: Nav) {
  const {d, order, addAddr, rmAddr, pay, gatewayLabel, gatewayKind} = useApp(); const t = totals(d);
  const [step, setStep] = useState(0);
  const [aid, setAid] = useState<string | null>(d.addresses.find(x => x.def)?.id ?? d.addresses[0]?.id ?? null);
  const [showForm, setShowForm] = useState(!d.addresses.length);
  const blank = {label: 'Home', name: d.user?.name ?? '', phone: '', street: '', apt: '', city: '', zip: '', def: !d.addresses.length};
  const [f, setF] = useState(blank);
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [top, setTop] = useState(''); const [payMsg, setPayMsg] = useState('');
  const [stage, setStage] = useState(''); const busy = useRef(false);
  const chosen = d.addresses.find(x => x.id === aid) ?? null;
  const saveAddr = () => {
    const e = validateAddr(f); setErrs(e);
    if (Object.keys(e).length) { setTop('Please fix the highlighted fields.'); return; }
    const r = addAddr(f); if (r.error) { setTop(r.error); return; }
    setAid(r.id ?? null); setShowForm(false); setTop(''); setF({...blank, def: false});
  };
  const place = async () => {
    if (!chosen) { setTop('Pick a delivery address first.'); setStep(0); return; }
    if (busy.current) return;
    busy.current = true; setTop('');
    const labels: Record<string, string> = {creating: 'Starting your payment...', awaiting: 'Waiting for your payment on the Tap page. Come back here when you are done.', confirming: 'Payment received. Saving your order...'};
    let c;
    try { c = await pay(totals(d).total, 'rt-' + (d.seq + 1) + '-' + d.bag.length, s => setStage(labels[s] ?? '')); } finally { busy.current = false; setStage(''); }
    if (!c.ok) { if (c.code === 'declined' || c.code === 'limit') { setPayMsg(c.message); setStep(1); } else setTop(c.message); return; }
    const r = order(shipFromAddr(chosen)); if (r.error) { setTop(r.error); return; } go('ordered', {id: r.id, ref: gatewayKind === 'tap' ? c.ref : undefined});
  };
  const steps = ['Delivery', 'Payment', 'Review'];
  return (
    <ScrollView contentContainerStyle={PAD} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
      <Top back={back} title="Checkout" />
      <View style={{...row, gap: 8, marginVertical: 12}}>
        {steps.map((s, i) => (
          <View key={s} style={{...row, gap: 6}}>
            <View style={{width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: i <= step ? C.red : C.card, borderWidth: 1.5, borderColor: i <= step ? C.red : C.line}}><T style={{color: i <= step ? '#fff' : C.grey, fontFamily: F.bold, fontSize: 12}}>{i + 1}</T></View>
            <T style={{fontFamily: i === step ? F.bold : F.med, color: i <= step ? C.red : C.grey, fontSize: 12}}>{s}</T>
          </View>
        ))}
      </View>
      {step === 0 ? (
        <View>
          <H size={28}>Where should it go?</H>
          <T style={{color: C.grey, marginTop: 4, marginBottom: 12}}>Choose your delivery address. Addresses are stored on this device only.</T>
          {d.addresses.map(a => (
            <Tap key={a.id} onPress={() => setAid(a.id)} accessibilityRole="button" accessibilityLabel={`${a.label} address, ${a.street}, ${a.city}${aid === a.id ? ', selected' : ''}`} accessibilityState={{selected: aid === a.id}}
              style={{backgroundColor: C.card, borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: 1.5, borderColor: aid === a.id ? C.red : C.line}}>
              <View style={{...row, justifyContent: 'space-between'}}>
                <View style={{...row, gap: 8}}><Pill label={a.label} on={true} />{a.def ? <T style={{color: C.red, fontFamily: F.bold, fontSize: 12}}>Default</T> : null}</View>
                <Tap onPress={() => { rmAddr(a.id); if (aid === a.id) setAid(null); }} accessibilityRole="button" accessibilityLabel={`Delete ${a.label} address`}><T style={{color: C.red, fontFamily: F.bold, fontSize: 12}}>Delete</T></Tap>
              </View>
              <T style={{fontFamily: F.bold, marginTop: 8}}>{a.name}</T>
              <T style={{color: C.grey, fontSize: 13}}>{[a.street, a.apt].filter(Boolean).join(', ')}</T>
              <T style={{color: C.grey, fontSize: 13}}>{a.city} {a.zip}</T>
              <T style={{color: C.grey, fontSize: 13}}>{a.phone}</T>
            </Tap>
          ))}
          {showForm ? (
            <View style={{backgroundColor: C.card, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line, marginBottom: 10}}>
              <T style={{fontFamily: F.bold, marginBottom: 8}}>Add an address.</T>
              <View style={{...row, gap: 8, marginBottom: 8}}>{['Home', 'Studio', 'Other'].map(l => <Pill key={l} label={l} on={f.label === l} onPress={() => setF({...f, label: l})} />)}</View>
              <Field label="Full name" value={f.name} onChange={v => setF({...f, name: v})} error={errs.name} testID="addr-name" />
              <Field label="Phone number" value={f.phone} onChange={v => setF({...f, phone: v})} error={errs.phone} placeholder="+1 (555) 000-0000" testID="addr-phone" />
              <Field label="Street address" value={f.street} onChange={v => setF({...f, street: v})} error={errs.street} placeholder="48 Orchard Street" testID="addr-street" />
              <Field label="Apartment, suite, etc. (optional)" value={f.apt} onChange={v => setF({...f, apt: v})} testID="addr-apt" />
              <Field label="City" value={f.city} onChange={v => setF({...f, city: v})} error={errs.city} testID="addr-city" />
              <Field label="ZIP or postal code" value={f.zip} onChange={v => setF({...f, zip: v})} error={errs.zip} testID="addr-zip" />
              <Tap onPress={() => setF({...f, def: !f.def})} accessibilityRole="button" accessibilityLabel="Set as my default delivery address" accessibilityState={{checked: f.def}} style={{...row, gap: 8, marginBottom: 10}}>
                <View style={{width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.red, backgroundColor: f.def ? C.red : 'transparent', alignItems: 'center', justifyContent: 'center'}}>{f.def ? <Ic n="check" c="w" s={12} /> : null}</View>
                <T style={{fontFamily: F.med, fontSize: 13}}>Set as my default delivery address</T>
              </Tap>
              <Btn label="Save address" onPress={saveAddr} />
            </View>
          ) : (
            <Btn label="+ Add a new address" ghost onPress={() => setShowForm(true)} style={{marginBottom: 10}} />
          )}
          {top ? <View style={{marginBottom: 10}}><Msg text={top} /></View> : null}
          <Btn label="Continue to payment" disabled={!chosen} onPress={() => { setTop(''); setStep(1); }} />
        </View>
      ) : null}
      {step === 1 ? (
        <View>
          <H size={28}>Choose payment.</H>
          <T style={{color: C.grey, marginTop: 4, marginBottom: 12}}>Choose a payment method.</T>
          <View style={{backgroundColor: C.card, borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: 1.5, borderColor: C.red}}>
            {gatewayKind === 'tap' ? (<>
              <T style={{fontFamily: F.bold}}>Card, via Tap Payments (test mode)</T>
              <T style={{color: C.grey, fontSize: 12, marginTop: 2}}>You pay on Tap's secure page with a test card (5123 4500 0000 0008, any future expiry, CVV 100). No real money moves and this app never sees card details.</T>
            </>) : (<>
              <T style={{fontFamily: F.bold}}>Test gateway (simulated)</T>
              <T style={{color: C.grey, fontSize: 12, marginTop: 2}}>{gatewayLabel}. No card is asked for. No real payment provider is connected.</T>
            </>)}
          </View>
          {['Card payment', 'Apple Pay', 'PayPal'].filter(m => !(gatewayKind === 'tap' && m === 'Card payment')).map(m => (
            <Tap key={m} onPress={() => setPayMsg(m + ' is not available in this build.')} accessibilityRole="button" accessibilityLabel={m + ', not available'}
              style={{backgroundColor: C.card, borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.line, opacity: 0.65}}>
              <View style={{...row, justifyContent: 'space-between'}}><T style={{fontFamily: F.bold}}>{m}</T><T style={{color: C.grey, fontSize: 12}}>Not available</T></View>
            </Tap>
          ))}
          {payMsg ? <View style={{marginBottom: 10}}><Msg text={payMsg} /></View> : null}
          <View style={{...row, gap: 10}}>
            <Btn label="Back" ghost onPress={() => setStep(0)} style={{flex: 1}} />
            <Btn label="Review order" onPress={() => setStep(2)} style={{flex: 2}} />
          </View>
        </View>
      ) : null}
      {step === 2 && chosen ? (
        <View>
          <H size={28}>Check your order.</H>
          <T style={{fontFamily: F.bold, marginTop: 16, marginBottom: 8}}>Your pieces</T>
          {d.bag.map(l => { const p = byId(l.pid); return (
            <View key={lineKey(l)} style={{...row, backgroundColor: C.card, borderRadius: 14, padding: 10, marginBottom: 8, borderWidth: 1, borderColor: C.line}}>
              <Photo id={p.id} round style={{width: 44, height: 44}} />
              <View style={{flex: 1, marginLeft: 10}}><T style={{fontFamily: F.bold, fontSize: 13}} numberOfLines={1}>{p.name}</T><T style={{color: C.grey, fontSize: 12}}>{l.size} · {l.colour} · Qty {l.qty}</T></View>
              <T style={{fontFamily: F.bold}}>{money(p.price * l.qty)}</T>
            </View> ); })}
          <View style={{...row, justifyContent: 'space-between', marginTop: 8}}><T style={{fontFamily: F.bold}}>Delivering to {chosen.label}</T><Tap onPress={() => setStep(0)} accessibilityRole="button" accessibilityLabel="Change delivery address"><T style={{color: C.red, fontFamily: F.bold, fontSize: 13}}>Change</T></Tap></View>
          <T style={{color: C.grey, fontSize: 13, marginTop: 4}}>{chosen.name} · {chosen.phone}</T>
          <T style={{color: C.grey, fontSize: 13}}>{[chosen.street, chosen.apt].filter(Boolean).join(', ')}, {chosen.city} {chosen.zip}</T>
          <T style={{color: C.grey, fontSize: 13, marginTop: 8}}>Standard delivery · {t.shipping ? money(t.shipping) : 'Free'} · {gatewayKind === 'tap' ? 'Tap Payments (test mode)' : 'Test gateway (simulated)'}</T>
          <View style={{backgroundColor: C.red, borderRadius: 22, padding: 18, marginTop: 14}}>
            <Line l="Subtotal" v={money(t.subtotal)} />
            {t.discount ? <Line l="Promo" v={`-${money(t.discount)}`} /> : null}
            <Line l="Standard delivery" v={t.shipping ? money(t.shipping) : 'Free'} />
            <View style={{height: 1, backgroundColor: 'rgba(255,246,232,0.5)', marginVertical: 8}} />
            <Line l="Total (USD)" v={money(t.total)} big />
          </View>
          {top ? <View style={{marginTop: 12}}><Msg text={top} /></View> : null}
          {stage ? <View style={{marginTop: 12}}><Msg text={stage} /></View> : null}
          <Btn label={stage ? 'Processing...' : `Place order · ${money(t.total)}`} disabled={!!stage} onPress={place} style={{marginTop: 14}} />
          <Btn label="Back" ghost onPress={() => setStep(1)} style={{marginTop: 10}} />
          <View style={{marginTop: 12}}><Sim /></View>
        </View>
      ) : null}
    </ScrollView>
  );
}

export function Ordered({go, p}: Nav & {p: {id: string; ref?: string}}) {
  return (
    <View style={{flex: 1, backgroundColor: C.red, justifyContent: 'center', padding: 24}}>
      <View style={{backgroundColor: C.cream, borderRadius: 28, padding: 24, alignItems: 'center'}}>
        <View style={{width: 64, height: 64, borderRadius: 32, backgroundColor: C.red, alignItems: 'center', justifyContent: 'center'}}><Ic n="check" c="w" s={30} /></View>
        <H size={28} style={{textAlign: 'center', marginTop: 14}}>Order placed.</H>
        <T style={{textAlign: 'center', color: C.grey, marginTop: 8}}>{p.ref ? `Order ${p.id} is saved on this device. Payment received through Tap Payments in test mode (reference ${p.ref}). No real money moved and nothing will ship.` : `Order ${p.id} is saved on this device. Nothing was charged and nothing will ship.`}</T>
        <Btn label="Track my order" onPress={() => go('order', {id: p.id})} style={{alignSelf: 'stretch', marginTop: 18}} />
        <Btn label="Keep browsing" ghost onPress={() => go('explore')} style={{alignSelf: 'stretch', marginTop: 10}} />
      </View>
    </View>
  );
}

export function Favs(nav: Nav) {
  const {d} = useApp(); const items = PRODUCTS.filter(p => d.favs.includes(p.id));
  return (
    <ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false}>
      <H size={30}>Saved for later.</H>
      <T style={{color: C.grey, marginTop: 4, marginBottom: 14}}>{items.length} saved</T>
      {items.length ? <Grid items={items} nav={nav} /> : <Empty title="No favourites yet" body="Tap the heart on any piece to keep it here." cta="Find something" onCta={() => nav.go('explore')} />}
    </ScrollView>
  );
}

export function Profile({go, say}: Nav) {
  const {d, signOut, reset} = useApp(); const t = totals(d); const inn = d.in && d.user;
  const Row = ({ic, l, sub, on}: {ic: string; l: string; sub?: string; on: () => void}) => (
    <Tap onPress={on} accessibilityRole="button" accessibilityLabel={l} style={{...row, paddingVertical: 14, borderTopWidth: 1, borderColor: C.line}}>
      <View style={{width: 40, height: 40, borderRadius: 20, backgroundColor: C.pink, alignItems: 'center', justifyContent: 'center'}}><Ic n={ic} c="r" s={20} /></View>
      <View style={{flex: 1, marginLeft: 12}}><T style={{fontFamily: F.bold}}>{l}</T>{sub ? <T style={{color: C.grey, fontSize: 12}}>{sub}</T> : null}</View>
      <Ic n="chev" c="g" s={14} />
    </Tap>
  );
  return (
    <ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false}>
      <View style={{backgroundColor: C.red, borderRadius: 26, padding: 20}}>
        <H size={26} color={C.cream}>{inn ? `Hey, ${firstName(d.user!.name)}.` : 'Hey, there.'}</H>
        <T style={{color: C.cream, marginTop: 4}}>{inn ? d.user!.email : 'Sign in to keep a profile on this device.'}</T>
        <View style={{...row, marginTop: 14, gap: 8}}>
          {[['Orders', d.orders.length], ['Saved', d.favs.length], ['In bag', t.count]].map(([l, v]) => (
            <View key={l as string} style={{flex: 1, backgroundColor: 'rgba(255,246,232,0.16)', borderRadius: 14, padding: 10, alignItems: 'center'}}>
              <T style={{fontFamily: F.dispX, color: '#fff', fontSize: 20}}>{v}</T><T style={{color: C.cream, fontSize: 12}}>{l}</T>
            </View>
          ))}
        </View>
      </View>
      {!inn ? <View style={{...row, gap: 10, marginTop: 14}}><Btn label="Sign in" onPress={() => go('signin')} style={{flex: 1}} /><Btn label="Join" ghost onPress={() => go('signup')} style={{flex: 1}} /></View> : null}
      <View style={{marginTop: 14}}>
        <Row ic="truck" l="My orders" sub="Track every order" on={() => go('orders')} />
        <Row ic="heart" l="Favourites" sub={`${d.favs.length} saved`} on={() => go('favs')} />
        <Row ic="trash" l="Reset local data" sub="Clears bag, favourites and orders" on={() => { reset(); say('Local data cleared.'); }} />
        {inn ? <Row ic="out" l="Sign out" on={() => { signOut(); say('Signed out.'); go('explore'); }} /> : null}
      </View>
      <View style={{marginTop: 14}}><Sim text="Redthread is a study app by Abdelrahman Walaa, inspired by a public fashion-app design. It is not a real store and is not affiliated with any brand." /></View>
    </ScrollView>
  );
}

export function Orders({go, back}: Nav) {
  const {d} = useApp();
  return (
    <ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false}>
      <Top back={back} title="My orders" />
      <H size={28}>Your orders.</H>
      {d.orders.length === 0 ? <Empty title="No orders yet" body="Place a simulated order to see tracking here." cta="Start exploring" onCta={() => go('explore')} /> : d.orders.map(o => (
        <Tap key={o.id} onPress={() => go('order', {id: o.id})} accessibilityRole="button" accessibilityLabel={`Order ${o.id}, ${STAGES[o.stage]}`} style={{...row, backgroundColor: C.card, borderRadius: 18, padding: 12, marginTop: 12, borderWidth: 1, borderColor: C.line}}>
          <View style={{...row}}>{o.lines.slice(0, 3).map((l, i) => <View key={i} style={{marginLeft: i ? -14 : 0, borderWidth: 2, borderColor: C.card, borderRadius: 28}}><Photo id={l.pid} round style={{width: 48, height: 48}} /></View>)}</View>
          <View style={{flex: 1, marginLeft: 12}}><T style={{fontFamily: F.bold}}>{o.id}</T><T style={{color: C.grey, fontSize: 12}}>{STAGES[o.stage]} · {money(o.total)}</T></View>
          <Ic n="chev" c="g" s={14} />
        </Tap>
      ))}
    </ScrollView>
  );
}

export function OrderDetail({back, say, p}: Nav & {p: {id: string}}) {
  const {d, advance} = useApp(); const o = d.orders.find(x => x.id === p.id);
  if (!o) return <ScrollView contentContainerStyle={PAD}><Top back={back} title="Order" /><Empty title="Order not found" body="It may have been cleared with the local data." /></ScrollView>;
  return (
    <ScrollView contentContainerStyle={PAD} showsVerticalScrollIndicator={false}>
      <Top back={back} title={o.id} />
      <H size={26}>Your orders.</H>
      <View style={{backgroundColor: C.card, borderRadius: 20, padding: 16, marginTop: 14, borderWidth: 1, borderColor: C.line}}>
        {STAGES.map((s, i) => (
          <View key={s} style={{...row, alignItems: 'flex-start'}}>
            <View style={{alignItems: 'center', width: 26}}>
              <View style={{width: 22, height: 22, borderRadius: 11, backgroundColor: i <= o.stage ? C.red : C.white, borderWidth: 2, borderColor: i <= o.stage ? C.red : C.line, alignItems: 'center', justifyContent: 'center'}}>{i <= o.stage ? <Ic n="check" c="w" s={12} /> : null}</View>
              {i < STAGES.length - 1 ? <View style={{width: 2, height: 26, backgroundColor: i < o.stage ? C.red : C.line}} /> : null}
            </View>
            <T style={{marginLeft: 10, fontFamily: i === o.stage ? F.bold : F.med, color: i <= o.stage ? C.ink : C.grey, marginTop: 1}}>{`${s}${i === o.stage ? '  ·  now' : ''}`}</T>
          </View>
        ))}
      </View>
      <Btn label="Advance status (simulation)" onPress={() => { const e = advance(o.id); say(e ?? 'Status advanced.'); }} disabled={o.stage >= STAGES.length - 1} style={{marginTop: 12}} />
      <T style={{color: C.grey, fontSize: 12, marginTop: 6}}>There is no courier. Status only changes when you press the button.</T>
      <T style={{fontFamily: F.bold, marginTop: 18, marginBottom: 6}}>Items</T>
      {o.lines.map(l => <View key={lineKey(l)} style={{...row, marginBottom: 8}}><Photo id={l.pid} round style={{width: 44, height: 44}} /><T style={{flex: 1, marginLeft: 10}}>{l.qty} × {byId(l.pid).name} ({l.size}, {l.colour})</T><T style={{fontFamily: F.bold}}>{money(byId(l.pid).price * l.qty)}</T></View>)}
      <T style={{fontFamily: F.bold, marginTop: 10}}>Total {money(o.total)}</T>
      <T style={{color: C.grey, marginTop: 14}}>Ship to: {o.ship.name}, {o.ship.address}, {o.ship.city}</T>
    </ScrollView>
  );
}
