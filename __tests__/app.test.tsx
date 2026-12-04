import React from 'react';
import ReactTestRenderer, {act} from 'react-test-renderer';
import {Shell} from '../App';
import {Provider} from '../src/store';
import {seed} from '../src/logic';
const mem: Record<string, string> = {};
const storage = {getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}} as any;
const NOW = new Date('2026-11-29T10:00:00');
const user = {name: 'Sam Rivera', email: 'alex@example.com', h: 'x'};
const text = (r: ReactTestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const live: any[] = [];
async function mount(route: string, p?: any, data: any = {}, gateway?: any) {
  let r!: ReactTestRenderer.ReactTestRenderer;
  await act(async () => { r = ReactTestRenderer.create(<Provider gateway={gateway} clock={() => NOW} storage={storage} initial={{...seed(), user, in: true, seen: true, ...data}}><Shell initial={[{n: route, p}]} /></Provider>); });
  live.push(r); return r;
}
const press = async (r: ReactTestRenderer.ReactTestRenderer, label: string) => { const b = r.root.findAll(n => n.props.accessibilityLabel === label && typeof n.props.onPress === 'function')[0]; if (!b) throw new Error('no button ' + label); await act(async () => { b.props.onPress(); }); };
const type = async (r: ReactTestRenderer.ReactTestRenderer, id: string, v: string) => { const i = r.root.findAll(n => n.props.testID === id && typeof n.props.onChangeText === 'function')[0]; await act(async () => { i.props.onChangeText(v); }); };
afterEach(async () => { while (live.length) { const r = live.pop(); await act(async () => { r.unmount(); }); } });
beforeEach(() => { Object.keys(mem).forEach(k => delete mem[k]); });
describe('screens', () => {
  it('onboarding shows tagline and the study notice', async () => { const t = text(await mount('onboarding')); expect(t).toContain('Find pieces you will actually wear'); expect(t).toContain('Local study build'); });
  it('explore greets the user and lists categories', async () => { const t = text(await mount('explore')); expect(t).toContain('Hi, Sam'); expect(t).toContain('Dress for the week.'); expect(t).toContain('Kids'); });
  it('kids category is an honest empty state', async () => { const r = await mount('explore'); await press(r, 'Kids'); expect(text(r)).toContain('Kids is not stocked'); });
  it('favourites empty state', async () => { expect(text(await mount('favs'))).toContain('No favourites yet'); });
});
describe('flows', () => {
  it('product: size is required, then adds to bag', async () => {
    const r = await mount('product', {id: 'denim'});
    await press(r, 'Add to bag'); expect(text(r)).toContain('Pick a size first.');
    await press(r, 'M'); await press(r, 'Add to bag'); expect(text(r)).toContain('Indigo Denim Jacket added to your bag.');
  });
  it('product: sold-out sizes cannot be chosen', async () => {
    const r = await mount('product', {id: 'sweat'}); const b = r.root.findAll(n => n.props.accessibilityLabel === 'XS' && n.props.accessibilityState)[0];
    expect(b.props.accessibilityState.disabled).toBe(true);
  });
  it('search narrows results and shows the empty state', async () => {
    const r = await mount('list', {}); await type(r, 'search', 'denim'); expect(text(r)).toContain('Indigo Denim Jacket'); expect(text(r)).not.toContain('Cherry Slogan Sweat');
    await type(r, 'search', 'zzzz'); expect(text(r)).toContain('Nothing matches');
  });
  it('filter sheet applies a size and price filter', async () => {
    const r = await mount('list', {kind: 'Jackets'}); expect(text(r)).toContain('3 results');
    await press(r, 'Filters'); await press(r, 'M'); for (let i = 0; i < 9; i++) await press(r, 'Decrease To price');
    expect(text(r)).toContain('$110'); await press(r, 'Show 1 item');
    expect(text(r)).toContain('1 result'); expect(text(r)).toContain('2 filters'); expect(text(r)).not.toContain('Black Leather Jacket');
  });
  it('bag: quantity, promo error and success', async () => {
    const d = {bag: [{pid: 'tank', size: 'S', colour: 'White', qty: 1}]}; const r = await mount('bag', undefined, d);
    expect(text(r)).toContain('$38.00');
    await press(r, 'More Block Print Tank'); expect(text(r)).toContain('$67.00');
    await type(r, 'promo', 'bad'); await press(r, 'Apply'); expect(text(r)).toContain('That code is not valid.');
    await type(r, 'promo', 'THREAD10'); await press(r, 'Apply'); expect(text(r)).toContain('10% off applied.');
  });
  it('checkout: three steps, address form validation, payment honesty, then place and track', async () => {
    const d = {bag: [{pid: 'tank', size: 'S', colour: 'White', qty: 1}]}; const r = await mount('checkout', undefined, d);
    expect(text(r)).toContain('Where should it go?'); expect(text(r)).toContain('stored on this device only');
    await press(r, 'Save address'); expect(text(r)).toContain('Enter a street address.'); expect(text(r)).toContain('Please fix the highlighted fields.');
    await type(r, 'addr-phone', '+201000000000'); await type(r, 'addr-street', '12 Example Street'); await type(r, 'addr-city', 'Cairo'); await type(r, 'addr-zip', '11511');
    await press(r, 'Save address'); expect(text(r)).toContain('Default');
    await press(r, 'Continue to payment'); expect(text(r)).toContain('Choose payment.');
    await press(r, 'Card payment, not available'); expect(text(r)).toContain('not available in this build');
    await press(r, 'Review order'); expect(text(r)).toContain('Check your order.'); expect(text(r)).toContain('Delivering to'); expect(text(r)).toContain('12 Example Street');
    await press(r, 'Place order · $38.00');
    expect(text(r)).toContain('Order placed.'); expect(text(r)).toContain('Nothing was charged');
    await press(r, 'Track my order'); expect(text(r)).toContain('Order placed'); await press(r, 'Advance status (simulation)'); expect(text(r)).toContain('Packed  ·  now');
  });
  it('bag: move to wishlist moves the line to favourites', async () => {
    const d = {bag: [{pid: 'tank', size: 'S', colour: 'White', qty: 1}]}; const r = await mount('bag', undefined, d);
    await press(r, 'Move Block Print Tank to wishlist'); expect(text(r)).toContain('Your bag is empty');
  });
  it('sign-up validation messages and success', async () => {
    const r = await mount('signup'); await press(r, 'Create account'); expect(text(r)).toContain('Enter your name.');
    await type(r, 'name', 'Sam Lee'); await type(r, 'email', 'sam@x.co'); await type(r, 'pw', 'longenough'); await press(r, 'Create account');
    expect(text(r)).toContain('Account created on this device.');
  });
  it('sign-in without an account gives a clear error', async () => {
    const r = await mount('signin', undefined, {user: null, in: false}); await type(r, 'email', 'a@b.co'); await type(r, 'pw', 'whatever1'); await press(r, 'Sign in');
    expect(text(r)).toContain('No account with that email on this device.');
  });
  it('profile can reset local data', async () => { const r = await mount('profile', undefined, {favs: ['hood']}); expect(text(r)).toContain('1 saved'); await press(r, 'Reset local data'); expect(text(r)).toContain('Local data cleared.'); });
});
describe('search suggestions', () => {
  it('shows recent searches and type chips when the query is empty, tapping a recent term searches it', async () => {
    const r = await mount('list', {}, {recent: ['denim']});
    expect(text(r)).toContain('Recently searched'); expect(text(r)).toContain('Browse by type');
    await press(r, 'Search denim');
    expect(text(r)).not.toContain('Recently searched');
  });
  it('clear removes the recent list', async () => {
    const r = await mount('list', {}, {recent: ['denim']});
    await press(r, 'Clear recent searches');
    expect(text(r)).not.toContain('Search denim');
  });
});
describe('featured carousel', () => {
  it('needs a size, then adds to the bag', async () => {
    const r = await mount('explore');
    expect(text(r)).toContain('Featured');
    const card = r.root.findAll(n => n.props.testID === 'featured-sweat')[0];
    const add = card.findAll(n => n.props.accessibilityLabel === 'Add to bag' && typeof n.props.onPress === 'function')[0];
    await act(async () => { add.props.onPress(); });
    expect(text(r)).toContain('Pick a size first.');
    const m = card.findAll(n => n.props.accessibilityLabel === 'M' && typeof n.props.onPress === 'function')[0];
    await act(async () => { m.props.onPress(); });
    const add2 = r.root.findAll(n => n.props.testID === 'featured-sweat')[0].findAll(n => n.props.accessibilityLabel === 'Add to bag' && typeof n.props.onPress === 'function')[0];
    await act(async () => { add2.props.onPress(); });
    expect(text(r)).not.toContain('Pick a size first.');
  });

  describe('Tap gateway in checkout', () => {
    const addr = {id: 'a1', label: 'Home', name: 'Sam Rivera', phone: '+201000000000', street: '12 Example Street', apt: '', city: 'Cairo', zip: '11511', def: true};
    const bag = {bag: [{pid: 'tank', size: 'S', colour: 'White', qty: 1}], addresses: [addr]};
    const gw = (result: any, stages: string[] = []) => ({mode: 'test', kind: 'tap', label: 'Tap Payments, test mode', charge: jest.fn(async (req: any) => { stages.forEach(s => req.onStage && req.onStage(s)); return result; })});
    it('shows the Tap test-mode payment option', async () => {
      const r = await mount('checkout', undefined, bag, gw({ok: true, ref: 'chg_1'}));
      await press(r, 'Continue to payment'); expect(text(r)).toContain('Tap Payments (test mode)'); expect(text(r)).toContain('never sees card details');
    });
    it('success: order is saved with the Tap reference', async () => {
      const g = gw({ok: true, ref: 'chg_TEST123'}); const r = await mount('checkout', undefined, bag, g);
      await press(r, 'Continue to payment'); await press(r, 'Review order'); await press(r, 'Place order · $38.00');
      expect(g.charge).toHaveBeenCalledTimes(1); expect(g.charge.mock.calls[0][0].amountMinor).toBe(3800);
      expect(text(r)).toContain('Order placed.'); expect(text(r)).toContain('chg_TEST123'); expect(text(r)).toContain('test mode');
    });
    it('declined: back to payment with the reason and no order', async () => {
      const r = await mount('checkout', undefined, bag, gw({ok: false, code: 'declined', message: 'The card was declined. You were not charged.'}));
      await press(r, 'Continue to payment'); await press(r, 'Review order'); await press(r, 'Place order · $38.00');
      expect(text(r)).toContain('The card was declined'); expect(text(r)).toContain('Choose payment.'); expect(text(r)).not.toContain('Order placed.');
      expect(JSON.parse(mem['redthread-study.v1'] ?? '{"orders":[]}').orders.length).toBe(0);
    });
    it('network error: stays on review so the user can retry', async () => {
      const r = await mount('checkout', undefined, bag, gw({ok: false, code: 'network', message: 'Could not reach the payment server. You were not charged.'}));
      await press(r, 'Continue to payment'); await press(r, 'Review order'); await press(r, 'Place order · $38.00');
      expect(text(r)).toContain('Could not reach the payment server'); expect(text(r)).toContain('Check your order.'); expect(text(r)).toContain('Place order');
    });
  });
});
