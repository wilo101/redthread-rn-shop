// Pure logic for the Redthread study app. Everything is local sample data: no store, no payment, no delivery service.
export type Colour = {name: string; hex: string};
export type Product = {id: string; name: string; cat: 'Men' | 'Women' | 'Winter' | 'Kids'; kind: 'Tops' | 'Dresses' | 'Trousers' | 'Shoes' | 'Accessories' | 'Jackets' | 'Outfits'; price: number; isNew: boolean; sizes: string[]; soldOut: string[]; colours: Colour[]; blurb: string; tint: string};
export type Line = {pid: string; size: string; colour: string; qty: number};
export type Order = {id: string; lines: Line[]; subtotal: number; shipping: number; discount: number; total: number; placedAt: string; stage: number; ship: {name: string; address: string; city: string}};
export type Addr = {id: string; label: string; name: string; phone: string; street: string; apt: string; city: string; zip: string; def: boolean};
export type NewAddr = Omit<Addr, 'id'>;
export type Data = {user: {name: string; email: string; h: string} | null; in: boolean; seen: boolean; favs: string[]; bag: Line[]; orders: Order[]; promo: string; seq: number; addresses: Addr[]; recent?: string[]};
export type Res<T> = {ok: true; data: Data; value: T} | {ok: false; error: string};
export const STAGES = ['Order placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered'];
export const PROMO = {code: 'THREAD10', pct: 10};
export const FREE_SHIP = 150; export const SHIP = 9;
const A = ['XS', 'S', 'M', 'L', 'XL']; const SH = ['38', '39', '40', '41', '42', '43']; const ONE = ['One size'];
const col = (...x: string[]): Colour[] => x.map(s => { const [name, hex] = s.split('|'); return {name, hex}; });
export const PRODUCTS: Product[] = [
  {id: 'sweat', name: 'Cherry Slogan Sweat', cat: 'Women', kind: 'Tops', price: 79, isNew: true, sizes: A, soldOut: ['XS'], colours: col('Cherry|#B01224', 'Cream|#F3E6CF', 'Ink|#1B1B1F'), blurb: 'Oversized crew sweat with a long drop hem. Brushed back, ribbed cuffs.', tint: '#F6B9A5'},
  {id: 'denim', name: 'Indigo Denim Jacket', cat: 'Men', kind: 'Jackets', price: 89, isNew: true, sizes: A, soldOut: [], colours: col('Indigo|#3B5B8C', 'Black|#1B1B1F'), blurb: 'Boxy trucker cut in washed denim with chest pockets.', tint: '#9DB8E6'},
  {id: 'chino', name: 'Khaki Chinos', cat: 'Men', kind: 'Trousers', price: 64, isNew: false, sizes: A, soldOut: ['XL'], colours: col('Khaki|#B79F76', 'Olive|#5D6A3A', 'Navy|#223049'), blurb: 'Relaxed through the thigh, tapered at the ankle. Stretch cotton twill.', tint: '#E7D3A6'},
  {id: 'leather', name: 'Black Leather Jacket', cat: 'Men', kind: 'Jackets', price: 189, isNew: false, sizes: A, soldOut: ['S', 'XL'], colours: col('Black|#1B1B1F'), blurb: 'Slim biker jacket in soft faux leather. Zip pockets, lined.', tint: '#C6A6E8'},
  {id: 'hood', name: 'Cream Hooded Wrap Look', cat: 'Winter', kind: 'Outfits', price: 68, isNew: true, sizes: A, soldOut: [], colours: col('Cream|#F3E6CF', 'Camel|#B58A5C'), blurb: 'Winter look: a fleece-lined cream hooded wrap. The photo is a close portrait, so the hood is what you see.', tint: '#F4C8C8'},
  {id: 'field', name: 'Navy Field Jacket', cat: 'Winter', kind: 'Jackets', price: 119, isNew: false, sizes: A, soldOut: ['XS', 'S'], colours: col('Navy|#223049', 'Olive|#5D6A3A'), blurb: 'Quilted field jacket with a corduroy collar and storm flap.', tint: '#9EC9B1'},
  {id: 'utility', name: 'Washed Jacket and Mustard Trousers Look', cat: 'Women', kind: 'Outfits', price: 92, isNew: false, sizes: A, soldOut: [], colours: col('Washed blue|#6F8FB6', 'Sand|#D9C6A0'), blurb: 'A full look: soft washed jacket over a white tank with mustard trousers, as shown.', tint: '#A8D5D0'},
  {id: 'slip', name: 'Midnight Slip Dress', cat: 'Women', kind: 'Dresses', price: 85, isNew: true, sizes: A, soldOut: ['M'], colours: col('Midnight|#15151C', 'Plum|#5B1F3A'), blurb: 'Fluid midi slip with an open back and adjustable straps.', tint: '#F2A4A0'},
  {id: 'jersey', name: 'Slate Jersey Dress', cat: 'Women', kind: 'Dresses', price: 62, isNew: false, sizes: A, soldOut: [], colours: col('Slate|#6B6670', 'Black|#1B1B1F'), blurb: 'Fine-stripe jersey tank dress. Easy fit, falls above the knee.', tint: '#D9C7E8'},
  {id: 'floral', name: 'Garden Cami Dress', cat: 'Women', kind: 'Dresses', price: 58, isNew: false, sizes: A, soldOut: ['XL'], colours: col('Midnight floral|#222B22'), blurb: 'Printed cami dress with a gathered bodice.', tint: '#BFE0B4'},
  {id: 'blush', name: 'Blush Chiffon Dress', cat: 'Women', kind: 'Dresses', price: 96, isNew: true, sizes: A, soldOut: [], colours: col('Blush|#E8C3C0', 'Sage|#A9B79A'), blurb: 'Floaty printed chiffon with long sleeves and a tiered skirt.', tint: '#F6D2C4'},
  {id: 'canvas', name: 'Canvas Sneakers', cat: 'Men', kind: 'Shoes', price: 55, isNew: false, sizes: SH, soldOut: ['38', '43'], colours: col('White|#F4F1EA', 'Black|#1B1B1F'), blurb: 'Classic white canvas low-top sneakers with a vulcanised sole.', tint: '#F2C75B'},
  {id: 'court', name: 'Cream Low-top Trainers', cat: 'Women', kind: 'Shoes', price: 72, isNew: true, sizes: SH, soldOut: [], colours: col('Ivory|#EFE8DA', 'Black|#1B1B1F'), blurb: 'Low-profile trainers with a leather-look upper and cushioned sole.', tint: '#B7C8F2'},
  {id: 'tote', name: 'Harbour Stripe Tote', cat: 'Women', kind: 'Accessories', price: 48, isNew: false, sizes: ONE, soldOut: [], colours: col('Blue stripe|#3C5B94'), blurb: 'Roomy striped tote with top handles and an inner pocket.', tint: '#A9D2F0'},
  {id: 'tank', name: 'Block Print Tank', cat: 'Men', kind: 'Tops', price: 29, isNew: true, sizes: A, soldOut: [], colours: col('White|#F4F1EA', 'Black|#1B1B1F'), blurb: 'Lightweight cotton tank with a bold front print.', tint: '#F4A25B'},
  {id: 'cap', name: 'Black Backwards Cap', cat: 'Men', kind: 'Accessories', price: 24, isNew: false, sizes: ONE, soldOut: [], colours: col('Black|#1B1B1F', 'Cherry|#B01224'), blurb: 'Six-panel cotton cap with an adjustable strap.', tint: '#C7C0F4'},
];
export const byId = (id: string) => PRODUCTS.find(p => p.id === id)!;
export const CATS = ['Men', 'Women', 'Kids', 'Winter'] as const;
export const KINDS = ['Trousers', 'Shoes', 'Jackets', 'Dresses', 'Tops', 'Outfits', 'Accessories'] as const;
export const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
export const COLOUR_FILTER = col('Black|#1B1B1F', 'White|#F4F1EA', 'Blue|#3B5B8C', 'Khaki|#B79F76', 'Cherry|#B01224', 'Cream|#F3E6CF');
export const money = (n: number) => `$${n.toFixed(2)}`;
export const seed = (): Data => ({user: null, in: false, seen: false, favs: [], bag: [], orders: [], promo: '', seq: 1000, addresses: []});

export type Filter = {cat?: string; kind?: string; q?: string; sizes: string[]; min: number; max: number; colours: string[]; inStock: boolean; onlyNew: boolean};
export const noFilter = (): Filter => ({sizes: [], min: 0, max: 200, colours: [], inStock: false, onlyNew: false});
export const filterCount = (f: Filter) => (f.sizes.length ? 1 : 0) + (f.min > 0 || f.max < 200 ? 1 : 0) + (f.colours.length ? 1 : 0) + (f.inStock ? 1 : 0) + (f.onlyNew ? 1 : 0);
const colourMatch = (p: Product, c: string) => p.colours.some(x => x.name.toLowerCase().includes(c.toLowerCase()));
export function filterProducts(f: Filter): Product[] {
  const q = (f.q ?? '').trim().toLowerCase();
  return PRODUCTS.filter(p => {
    if (f.cat && p.cat !== f.cat) return false;
    if (f.kind && p.kind !== f.kind) return false;
    if (q && !(`${p.name} ${p.kind} ${p.cat}`.toLowerCase().includes(q) || p.colours.some(c => c.name.toLowerCase().includes(q)))) return false;
    if (p.price < f.min || p.price > f.max) return false;
    if (f.onlyNew && !p.isNew) return false;
    if (f.sizes.length && !f.sizes.some(s => p.sizes.includes(s) && !p.soldOut.includes(s))) return false;
    if (f.inStock && p.sizes.every(s => p.soldOut.includes(s))) return false;
    if (f.colours.length && !f.colours.some(c => colourMatch(p, c))) return false;
    return true;
  });
}
const ok = <T,>(data: Data, value: T): Res<T> => ({ok: true, data, value});
const bad = (error: string): Res<never> => ({ok: false, error});
export const lineKey = (l: {pid: string; size: string; colour: string}) => `${l.pid}|${l.size}|${l.colour}`;
export function addToBag(d: Data, pid: string, size: string, colour: string): Res<string> {
  const p = PRODUCTS.find(x => x.id === pid); if (!p) return bad('That product is not in the catalogue.');
  if (!size) return bad('Pick a size first.');
  if (!p.sizes.includes(size)) return bad(`Size ${size} does not exist for this item.`);
  if (p.soldOut.includes(size)) return bad(`Size ${size} is sold out.`);
  if (!p.colours.some(c => c.name === colour)) return bad('Pick a colour first.');
  const k = lineKey({pid, size, colour}); const ex = d.bag.find(l => lineKey(l) === k);
  if (ex && ex.qty >= 5) return bad('You can add at most 5 of the same item.');
  const bag = ex ? d.bag.map(l => (lineKey(l) === k ? {...l, qty: l.qty + 1} : l)) : [...d.bag, {pid, size, colour, qty: 1}];
  return ok({...d, bag}, `${p.name} added to your bag.`);
}
export function setQty(d: Data, key: string, qty: number): Data {
  return {...d, bag: qty <= 0 ? d.bag.filter(l => lineKey(l) !== key) : d.bag.map(l => (lineKey(l) === key ? {...l, qty: Math.min(5, qty)} : l))};
}
export const toggleFav = (d: Data, pid: string): Data => ({...d, favs: d.favs.includes(pid) ? d.favs.filter(x => x !== pid) : [...d.favs, pid]});
export function applyPromo(d: Data, code: string): Res<string> {
  const c = code.trim().toUpperCase(); if (!c) return bad('Enter a code first.');
  if (c !== PROMO.code) return bad('That code is not valid.');
  if (!d.bag.length) return bad('Add something to your bag first.');
  return ok({...d, promo: c}, `${PROMO.pct}% off applied.`);
}
export function totals(d: Data) {
  const subtotal = Math.round(d.bag.reduce((s, l) => s + byId(l.pid).price * l.qty, 0) * 100) / 100;
  const discount = d.promo === PROMO.code ? Math.round(subtotal * PROMO.pct) / 100 : 0;
  const after = subtotal - discount; const shipping = d.bag.length === 0 ? 0 : after >= FREE_SHIP ? 0 : SHIP;
  return {subtotal, discount, shipping, total: Math.round((after + shipping) * 100) / 100, count: d.bag.reduce((s, l) => s + l.qty, 0)};
}
export type Ship = {name: string; address: string; city: string};
export function validateShip(s: Ship): Record<string, string> {
  const e: Record<string, string> = {};
  if (s.name.trim().length < 2) e.name = 'Enter your full name.';
  if (s.address.trim().length < 5) e.address = 'Enter a street address.';
  if (s.city.trim().length < 2) e.city = 'Enter a city.';
  return e;
}
export function placeOrder(d: Data, s: Ship, now: Date): Res<string> {
  if (!d.bag.length) return bad('Your bag is empty.');
  const e = validateShip(s); const first = Object.values(e)[0]; if (first) return bad(first);
  const t = totals(d); const id = `RT-${d.seq + 1}`;
  const o: Order = {id, lines: d.bag, subtotal: t.subtotal, shipping: t.shipping, discount: t.discount, total: t.total, placedAt: now.toISOString(), stage: 0, ship: {name: s.name.trim(), address: s.address.trim(), city: s.city.trim()}};
  return ok({...d, bag: [], promo: '', orders: [o, ...d.orders], seq: d.seq + 1}, id);
}
export function validateAddr(a: Partial<NewAddr>): Record<string, string> {
  const e: Record<string, string> = {};
  if (!a.name || a.name.trim().length < 2) e.name = 'Enter the full name.';
  if (!a.phone || !/^[\d\s+()-]{7,18}$/.test(a.phone.trim())) e.phone = 'Enter a valid phone number.';
  if (!a.street || a.street.trim().length < 5) e.street = 'Enter a street address.';
  if (!a.city || a.city.trim().length < 2) e.city = 'Enter a city.';
  if (!a.zip || a.zip.trim().length < 3) e.zip = 'Enter a ZIP or postal code.';
  return e;
}
export function addAddress(d: Data, a: NewAddr): Res<string> {
  const e = validateAddr(a); const first = Object.values(e)[0]; if (first) return bad(first);
  const def = a.def || !d.addresses.length; const id = `a-${d.seq + 1}`;
  const entry: Addr = {id, label: a.label || 'Home', name: a.name.trim(), phone: a.phone.trim(), street: a.street.trim(), apt: a.apt.trim(), city: a.city.trim(), zip: a.zip.trim(), def};
  return ok({...d, addresses: [...(def ? d.addresses.map(x => ({...x, def: false})) : d.addresses), entry], seq: d.seq + 1}, id);
}
export const setDefaultAddress = (d: Data, id: string): Data => ({...d, addresses: d.addresses.map(x => ({...x, def: x.id === id}))});
export function removeAddress(d: Data, id: string): Data {
  const rest = d.addresses.filter(x => x.id !== id);
  if (rest.length && !rest.some(x => x.def)) rest[0] = {...rest[0], def: true};
  return {...d, addresses: rest};
}
export const shipFromAddr = (a: Addr): Ship => ({name: a.name, address: [a.street, a.apt].filter(Boolean).join(', '), city: [a.city, a.zip].filter(Boolean).join(' ')});
export function moveToFavs(d: Data, key: string): Data {
  const l = d.bag.find(x => lineKey(x) === key); if (!l) return d;
  return {...d, bag: d.bag.filter(x => lineKey(x) !== key), favs: d.favs.includes(l.pid) ? d.favs : [...d.favs, l.pid]};
}
export function advance(d: Data, id: string): Res<string> {
  const o = d.orders.find(x => x.id === id); if (!o) return bad('Order not found.');
  if (o.stage >= STAGES.length - 1) return bad('This order is already delivered.');
  return ok({...d, orders: d.orders.map(x => (x.id === id ? {...x, stage: x.stage + 1} : x))}, STAGES[o.stage + 1]);
}
// Local credential check only: a plain non-cryptographic hash so the password is not stored in the clear. No server involved.
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); };
export const validEmail = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e.trim());
export function signUp(d: Data, name: string, email: string, pw: string): Res<string> {
  if (name.trim().length < 2) return bad('Enter your name.');
  if (!validEmail(email)) return bad('Enter a valid email address.');
  if (pw.length < 8) return bad('Use at least 8 characters for the password.');
  const n = name.trim();
  return ok({...d, user: {name: n, email: email.trim().toLowerCase(), h: hash(pw)}, in: true, seen: true}, n);
}
export function signIn(d: Data, email: string, pw: string): Res<string> {
  if (!validEmail(email)) return bad('Enter a valid email address.');
  if (!pw) return bad('Enter your password.');
  if (!d.user || d.user.email !== email.trim().toLowerCase()) return bad('No account with that email on this device. Create one first.');
  if (d.user.h !== hash(pw)) return bad('That password does not match.');
  return ok({...d, in: true}, d.user.name);
}
export const signOut = (d: Data): Data => ({...d, in: false});
export const firstName = (n: string) => n.trim().split(/\s+/)[0];

export const MAX_RECENT = 6;
export const addRecent = (d: Data, q: string): Data => {
  const t = q.trim().replace(/\s+/g, ' ').slice(0, 40);
  if (t.length < 2) return d;
  const rest = (d.recent ?? []).filter(x => x.toLowerCase() !== t.toLowerCase());
  return {...d, recent: [t, ...rest].slice(0, MAX_RECENT)};
};
export const clearRecent = (d: Data): Data => ({...d, recent: []});
