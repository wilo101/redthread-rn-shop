import {addAddress, removeAddress, setDefaultAddress, shipFromAddr, validateAddr, moveToFavs, addToBag, advance, applyPromo, byId, filterProducts, noFilter, filterCount, placeOrder, PRODUCTS, seed, setQty, signIn, signUp, toggleFav, totals, lineKey, STAGES, addRecent, clearRecent} from '../src/logic';
const NOW = new Date('2026-11-29T10:00:00');
const ship = {name: 'Alex Morgan', address: '12 Example Street', city: 'Cairo'};
const must = <T,>(r: any): any => { expect(r.ok).toBe(true); return r; };
describe('catalogue and filters', () => {
  it('has 16 products with valid sizes and a first colour', () => { expect(PRODUCTS).toHaveLength(16); PRODUCTS.forEach(p => { expect(p.colours.length).toBeGreaterThan(0); p.soldOut.forEach(s => expect(p.sizes).toContain(s)); }); });
  it('filters by category, kind, search text and price', () => {
    expect(filterProducts({...noFilter(), cat: 'Kids'})).toHaveLength(0);
    expect(filterProducts({...noFilter(), kind: 'Shoes'}).map(p => p.id).sort()).toEqual(['canvas', 'court']);
    expect(filterProducts({...noFilter(), q: 'denim'}).map(p => p.id)).toContain('denim');
    expect(filterProducts({...noFilter(), max: 60}).every(p => p.price <= 60)).toBe(true);
    expect(filterProducts({...noFilter(), min: 100}).map(p => p.id).sort()).toEqual(['field', 'leather']);
  });
  it('size filter ignores sold-out sizes', () => { const r = filterProducts({...noFilter(), sizes: ['XS'], kind: 'Jackets'}); expect(r.map(p => p.id)).not.toContain('field'); expect(r.map(p => p.id)).toContain('denim'); });
  it('colour, new and count', () => { const f = {...noFilter(), colours: ['Cherry'], onlyNew: true}; expect(filterProducts(f).map(p => p.id)).toEqual(['sweat']); expect(filterCount(f)).toBe(2); });
});
describe('bag', () => {
  it('requires size, rejects sold out, merges lines, caps quantity', () => {
    const d = seed();
    expect((addToBag(d, 'denim', '', 'Indigo') as any).error).toBe('Pick a size first.');
    expect((addToBag(d, 'sweat', 'XS', 'Cherry') as any).error).toMatch(/sold out/);
    expect((addToBag(d, 'denim', 'M', 'Pink') as any).error).toMatch(/colour/);
    let cur = must(addToBag(d, 'denim', 'M', 'Indigo')).data; cur = must(addToBag(cur, 'denim', 'M', 'Indigo')).data;
    expect(cur.bag).toHaveLength(1); expect(cur.bag[0].qty).toBe(2);
    for (let i = 0; i < 3; i++) cur = must(addToBag(cur, 'denim', 'M', 'Indigo')).data;
    expect((addToBag(cur, 'denim', 'M', 'Indigo') as any).error).toMatch(/at most 5/);
  });
  it('setQty removes at zero', () => { const d = must(addToBag(seed(), 'tank', 'S', 'White')).data; expect(setQty(d, lineKey(d.bag[0]), 0).bag).toHaveLength(0); });
  it('totals: shipping threshold and promo', () => {
    let d = must(addToBag(seed(), 'tank', 'S', 'White')).data; expect(totals(d)).toMatchObject({subtotal: 29, shipping: 9, total: 38});
    d = must(addToBag(d, 'leather', 'M', 'Black')).data; expect(totals(d)).toMatchObject({subtotal: 218, shipping: 0, total: 218});
    expect((applyPromo(d, 'nope') as any).error).toBe('That code is not valid.');
    d = must(applyPromo(d, ' thread10 ')).data; expect(totals(d)).toMatchObject({discount: 21.8, total: 196.2});
    expect((applyPromo(seed(), 'THREAD10') as any).error).toMatch(/bag first/);
  });
  it('subtotal is exact in cents', () => { let d = seed(); d = must(addToBag(d, 'cap', 'One size', 'Black')).data; d = must(addToBag(d, 'tote', 'One size', 'Blue stripe')).data; expect(totals(d).subtotal).toBe(72); });
});
describe('favourites', () => { it('toggles', () => { const a = toggleFav(seed(), 'hood'); expect(a.favs).toEqual(['hood']); expect(toggleFav(a, 'hood').favs).toEqual([]); }); });
describe('checkout and tracking', () => {
  it('validates the address and refuses an empty bag', () => {
    expect((placeOrder(seed(), ship, NOW) as any).error).toBe('Your bag is empty.');
    const d = must(addToBag(seed(), 'tank', 'S', 'White')).data;
    expect((placeOrder(d, {...ship, name: ''}, NOW) as any).error).toBe('Enter your full name.');
    expect((placeOrder(d, {...ship, city: ''}, NOW) as any).error).toBe('Enter a city.');
  });
  it('places an order, clears the bag, then steps through every stage', () => {
    let d = must(addToBag(seed(), 'tank', 'S', 'White')).data;
    const r = placeOrder(d, ship, NOW) as any; expect(r.ok).toBe(true); d = r.data; expect(r.value).toBe('RT-1001'); expect(d.bag).toHaveLength(0); expect(d.orders[0]).toMatchObject({total: 38, stage: 0});
    for (let i = 1; i < STAGES.length; i++) d = must(advance(d, 'RT-1001')).data;
    expect(d.orders[0].stage).toBe(4); expect((advance(d, 'RT-1001') as any).error).toMatch(/already delivered/);
    expect((advance(d, 'zzz') as any).error).toBe('Order not found.');
  });
});
describe('local account', () => {
  it('validates sign-up and sign-in', () => {
    expect((signUp(seed(), 'A', 'a@b.co', 'password1') as any).error).toBe('Enter your name.');
    expect((signUp(seed(), 'Alex', 'bad', 'password1') as any).error).toMatch(/valid email/);
    expect((signUp(seed(), 'Alex', 'a@b.co', 'short') as any).error).toMatch(/8 characters/);
    const d = must(signUp(seed(), 'Alex Morgan', 'Alex@B.co', 'password1')).data;
    expect(d.user.email).toBe('alex@b.co'); expect(JSON.stringify(d)).not.toContain('password1');
    expect((signIn(seed(), 'a@b.co', 'password1') as any).error).toMatch(/No account/);
    expect((signIn(d, 'alex@b.co', 'wrongpass') as any).error).toMatch(/does not match/);
    expect(signIn(d, 'ALEX@b.co', 'password1').ok).toBe(true);
    expect(byId('denim').name).toBe('Indigo Denim Jacket');
  });
});

describe('address book', () => {
  const a = {label: 'Home', name: 'Alex Morgan', phone: '+201000000000', street: '12 Example Street', apt: 'Flat 3', city: 'Cairo', zip: '11511', def: false};
  it('validates each required field', () => {
    const e = validateAddr({}); expect(e).toMatchObject({name: expect.any(String), phone: expect.any(String), street: expect.any(String), city: expect.any(String), zip: expect.any(String)});
    expect(validateAddr({...a, phone: 'abc'}).phone).toBe('Enter a valid phone number.');
    expect(validateAddr(a)).toEqual({});
    expect((addAddress(seed(), {...a, street: ''}) as any).error).toBe('Enter a street address.');
  });
  it('first address becomes default; a new default demotes the old', () => {
    let d = must(addAddress(seed(), a)).data; expect(d.addresses).toHaveLength(1); expect(d.addresses[0].def).toBe(true); expect(d.addresses[0].label).toBe('Home');
    d = must(addAddress(d, {...a, label: 'Studio', street: '44 Side Lane'})).data; expect(d.addresses.map((x: any) => x.def)).toEqual([true, false]);
    d = must(addAddress(d, {...a, label: 'Other', street: '7 Palm Walk', def: true})).data;
    expect(d.addresses.map((x: any) => x.def)).toEqual([false, false, true]); expect(d.addresses.find((x: any) => x.def).label).toBe('Other');
  });
  it('setDefaultAddress and removeAddress promote the first remaining', () => {
    let d = must(addAddress(seed(), a)).data; d = must(addAddress(d, {...a, label: 'Studio', street: '44 Side Lane'})).data;
    d = setDefaultAddress(d, d.addresses[1].id); expect(d.addresses.map((x: any) => x.def)).toEqual([false, true]);
    d = removeAddress(d, d.addresses[1].id); expect(d.addresses).toHaveLength(1); expect(d.addresses[0].def).toBe(true);
    d = removeAddress(d, d.addresses[0].id); expect(d.addresses).toHaveLength(0);
  });
  it('shipFromAddr maps to the order ship shape', () => {
    const d = must(addAddress(seed(), a)).data; const sh = shipFromAddr(d.addresses[0]);
    expect(sh).toEqual({name: 'Alex Morgan', address: '12 Example Street, Flat 3', city: 'Cairo 11511'});
    expect(shipFromAddr({...d.addresses[0], apt: ''}).address).toBe('12 Example Street');
  });
});
describe('move to wishlist', () => {
  it('moves a bag line to favourites and keeps the other line', () => {
    let d = must(addToBag(seed(), 'tank', 'S', 'White')).data; d = must(addToBag(d, 'denim', 'M', 'Indigo')).data;
    const key = lineKey(d.bag[0]); d = moveToFavs(d, key);
    expect(d.bag).toHaveLength(1); expect(d.bag[0].pid).toBe('denim'); expect(d.favs).toEqual(['tank']);
    expect(moveToFavs(d, key)).toEqual(d); // missing key is a no-op
    expect(moveToFavs(d, lineKey(d.bag[0])).favs).toEqual(['tank', 'denim']);
  });
});
describe('recent searches', () => {
  it('keeps newest first, de-duplicates ignoring case, caps at 6, ignores 1-char terms', () => {
    let d = seed();
    d = addRecent(d, 'denim'); d = addRecent(d, 'Hood'); d = addRecent(d, 'DENIM');
    expect(d.recent).toEqual(['DENIM', 'Hood']);
    expect(addRecent(d, ' a ').recent).toEqual(['DENIM', 'Hood']);
    for (const w of ['aa', 'bb', 'cc', 'dd', 'ee']) d = addRecent(d, w);
    expect(d.recent!.length).toBe(6); expect(d.recent![0]).toBe('ee');
    expect(clearRecent(d).recent).toEqual([]);
  });
});
