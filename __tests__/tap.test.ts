/** @jest-environment node */
/// <reference types="node" />
import http from 'http';
import {TapGateway} from '../src/tapGateway';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const {createApp} = require('../server/app');

const json = (status: number, body: any) => ({status, json: async () => body}) as any;
const nosleep = async () => {};

describe('TapGateway (client)', () => {
  const mk = (responses: any[], extra: any = {}) => {
    const calls: any[] = [];
    const fetchImpl = jest.fn(async (url: string, init: any) => { calls.push({url, init}); const r = responses.shift(); if (r instanceof Error) throw r; return r; }) as any;
    const opened: string[] = [];
    return {calls, opened, g: new TapGateway({baseUrl: 'http://srv/', fetchImpl, openUrl: u => { opened.push(u); }, sleep: nosleep, pollMs: 1, timeoutMs: 50, ...extra})};
  };
  const created = json(200, {id: 'chg_A1', status: 'INITIATED', url: 'https://checkout.tap.company/?x=1'});
  it('success: creates, opens the hosted page, polls until CAPTURED', async () => {
    const stages: string[] = [];
    const {g, opened, calls} = mk([created, json(200, {status: 'INITIATED'}), json(200, {status: 'CAPTURED'})]);
    const r = await g.charge({amountMinor: 3800, methodId: 'x', idempotencyKey: 'rt-1-1', onStage: s => stages.push(s)});
    expect(r).toEqual({ok: true, ref: 'chg_A1'}); expect(opened).toEqual(['https://checkout.tap.company/?x=1']);
    expect(JSON.parse(calls[0].init.body)).toEqual({amountMinor: 3800, currency: 'USD', idempotencyKey: 'rt-1-1'});
    expect(calls[1].url).toBe('http://srv/charges/chg_A1'); expect(stages).toEqual(['creating', 'awaiting', 'confirming']);
  });
  it('declined card is reported as declined', async () => {
    const {g} = mk([created, json(200, {status: 'DECLINED'})]);
    const r = await g.charge({amountMinor: 3800, methodId: 'x', idempotencyKey: 'rt-1-1'});
    expect(r).toMatchObject({ok: false, code: 'declined'});
  });
  it('cancelled or abandoned payment', async () => {
    const {g} = mk([created, json(200, {status: 'ABANDONED'})]);
    expect(await g.charge({amountMinor: 3800, methodId: 'x', idempotencyKey: 'rt-1-1'})).toMatchObject({ok: false, code: 'cancelled'});
  });
  it('still pending after the wait: timeout, not a success', async () => {
    const pend = Array.from({length: 200}, () => json(200, {status: 'INITIATED'}));
    const {g} = mk([created, ...pend], {sleep: () => new Promise(r => setTimeout(r, 5))});
    expect(await g.charge({amountMinor: 3800, methodId: 'x', idempotencyKey: 'rt-1-1'})).toMatchObject({ok: false, code: 'timeout'});
  });
  it('server unreachable when starting: network error and nothing opened', async () => {
    const {g, opened} = mk([new Error('offline')]);
    expect(await g.charge({amountMinor: 3800, methodId: 'x', idempotencyKey: 'rt-1-1'})).toMatchObject({ok: false, code: 'network'}); expect(opened).toEqual([]);
  });
  it('server rejects the request: shows its message', async () => {
    const {g} = mk([json(400, {error: 'amountMinor must be a whole number between 100 and 500000'})]);
    const r: any = await g.charge({amountMinor: 5, methodId: 'x', idempotencyKey: 'rt-1-1'});
    expect(r.ok).toBe(false); expect(r.message).toContain('between 100 and 500000');
  });
  it('connection drops while polling: gives up with a network error after repeated failures', async () => {
    const {g} = mk([created, ...Array.from({length: 6}, () => new Error('offline'))]);
    expect(await g.charge({amountMinor: 3800, methodId: 'x', idempotencyKey: 'rt-1-1'})).toMatchObject({ok: false, code: 'network'});
  });
});

function request(port: number, method: string, path: string, body?: any): Promise<{status: number; body: any}> {
  return new Promise((resolve, reject) => {
    const req = http.request({port, method, path, headers: {'Content-Type': 'application/json'}}, res => {
      let d = ''; res.on('data', c => (d += c)); res.on('end', () => { let b: any = d; try { b = JSON.parse(d); } catch (e) { /* html */ } resolve({status: res.statusCode || 0, body: b}); });
    });
    req.on('error', reject); if (body) req.write(JSON.stringify(body)); req.end();
  });
}

describe('payment server', () => {
  let server: http.Server; let port: number; const tapCalls: any[] = []; let tapReply: any;
  beforeAll(async () => {
    const fetchImpl = async (url: string, init: any) => { tapCalls.push({url, init}); return tapReply(url, init); };
    server = createApp({secretKey: 'sk_test_unit', fetchImpl, publicUrl: 'http://pay.example'});
    await new Promise<void>(r => server.listen(0, () => r())); port = (server.address() as any).port;
  });
  afterAll(() => new Promise<void>(r => server.close(() => r())));
  beforeEach(() => { tapCalls.length = 0; });
  it('creates a charge with the secret key server side and returns only what the app needs', async () => {
    tapReply = async () => json(200, {id: 'chg_S1', status: 'INITIATED', amount: 38, currency: 'USD', transaction: {url: 'https://checkout.tap.company/?t=1'}, response: {message: 'Initiated'}, secretish: 'x'});
    const r = await request(port, 'POST', '/charges', {amountMinor: 3800, idempotencyKey: 'rt-key-1'});
    expect(r.status).toBe(200); expect(r.body).toEqual({id: 'chg_S1', status: 'INITIATED', amountMinor: 3800, currency: 'USD', url: 'https://checkout.tap.company/?t=1', message: 'Initiated'});
    expect(tapCalls[0].init.headers.Authorization).toBe('Bearer sk_test_unit');
    const sent = JSON.parse(tapCalls[0].init.body); expect(sent.amount).toBe(38); expect(sent.redirect.url).toBe('http://pay.example/return');
  });
  it('rejects bad amounts, currencies and missing keys before calling Tap', async () => {
    expect((await request(port, 'POST', '/charges', {amountMinor: 50, idempotencyKey: 'rt-key-2'})).status).toBe(400);
    expect((await request(port, 'POST', '/charges', {amountMinor: 999999, idempotencyKey: 'rt-key-2'})).status).toBe(400);
    expect((await request(port, 'POST', '/charges', {amountMinor: 3800.5, idempotencyKey: 'rt-key-2'})).status).toBe(400);
    expect((await request(port, 'POST', '/charges', {amountMinor: 3800, currency: 'EUR', idempotencyKey: 'rt-key-2'})).status).toBe(400);
    expect((await request(port, 'POST', '/charges', {amountMinor: 3800})).status).toBe(400);
    expect(tapCalls.length).toBe(0);
  });
  it('reuses the open charge for the same idempotency key', async () => {
    tapReply = async (url: string, init: any) => init.method === 'POST' ? json(200, {id: 'chg_S2', status: 'INITIATED', amount: 20, currency: 'USD', transaction: {url: 'u'}}) : json(200, {id: 'chg_S2', status: 'INITIATED', amount: 20, currency: 'USD', transaction: {url: 'u'}});
    await request(port, 'POST', '/charges', {amountMinor: 2000, idempotencyKey: 'rt-key-3'});
    tapCalls.length = 0;
    const r = await request(port, 'POST', '/charges', {amountMinor: 2000, idempotencyKey: 'rt-key-3'});
    expect(r.body.id).toBe('chg_S2'); expect(tapCalls.every(c => c.init.method === 'GET')).toBe(true);
  });
  it('returns 502 with the provider message when Tap rejects', async () => {
    tapReply = async () => json(400, {errors: [{description: 'Invalid amount'}]});
    const r = await request(port, 'POST', '/charges', {amountMinor: 3800, idempotencyKey: 'rt-key-4'});
    expect(r.status).toBe(502); expect(r.body.error).toBe('Invalid amount');
  });
  it('reads a charge status and refuses odd ids', async () => {
    tapReply = async () => json(200, {id: 'chg_S9', status: 'CAPTURED', amount: 12.5, currency: 'USD'});
    const r = await request(port, 'GET', '/charges/chg_S9'); expect(r.body).toMatchObject({status: 'CAPTURED', amountMinor: 1250});
    expect((await request(port, 'GET', '/charges/..%2Fx')).status).toBe(404);
  });
});
