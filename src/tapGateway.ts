import {ChargeReq, ChargeResult, PaymentGateway} from './gateway';

type Opts = {baseUrl: string; openUrl: (url: string) => Promise<unknown> | void; fetchImpl?: typeof fetch; pollMs?: number; timeoutMs?: number; sleep?: (ms: number) => Promise<void>};
type Remote = {id: string; status: string; url?: string; message?: string};

const FAILED = ['DECLINED', 'FAILED', 'RESTRICTED', 'UNKNOWN'];
const CANCELLED = ['CANCELLED', 'ABANDONED', 'VOID', 'TIMEDOUT'];

/** Pays through Tap Payments (test mode) using the hosted checkout page. The secret key lives only on the server. */
export class TapGateway implements PaymentGateway {
  readonly mode = 'test' as const;
  readonly kind = 'tap' as const;
  readonly label = 'Tap Payments, test mode';
  private o: Required<Omit<Opts, 'fetchImpl'>> & {fetchImpl: typeof fetch};
  constructor(o: Opts) {
    this.o = {pollMs: 2000, timeoutMs: 5 * 60 * 1000, sleep: ms => new Promise(r => setTimeout(r, ms)), fetchImpl: o.fetchImpl ?? ((u: any, i?: any) => fetch(u, i)), ...o};
  }
  private async call(path: string, init?: RequestInit): Promise<{status: number; json: any}> {
    const res = await this.o.fetchImpl(this.o.baseUrl.replace(/\/$/, '') + path, {...init, headers: {'Content-Type': 'application/json'}});
    let json: any = {};
    try { json = await res.json(); } catch (e) { /* empty body */ }
    return {status: res.status, json};
  }
  async charge(req: ChargeReq): Promise<ChargeResult> {
    const net = (): ChargeResult => ({ok: false, code: 'network', message: 'Could not reach the payment server. Check your connection and try again. You were not charged.'});
    req.onStage?.('creating');
    let created: Remote;
    try {
      const r = await this.call('/charges', {method: 'POST', body: JSON.stringify({amountMinor: req.amountMinor, currency: 'USD', idempotencyKey: req.idempotencyKey})});
      if (r.status !== 200 || !r.json.id) return {ok: false, code: 'failed', message: (r.json && r.json.error) || 'The payment could not be started. You were not charged.'};
      created = r.json;
    } catch (e) { return net(); }
    if (created.status === 'CAPTURED') return {ok: true, ref: created.id};
    if (!created.url) return {ok: false, code: 'failed', message: 'The payment page was not provided. You were not charged.'};
    try { await this.o.openUrl(created.url); } catch (e) { return {ok: false, code: 'failed', message: 'Could not open the payment page.'}; }
    req.onStage?.('awaiting');
    const start = Date.now(); let misses = 0;
    while (Date.now() - start < this.o.timeoutMs) {
      await this.o.sleep(this.o.pollMs);
      try {
        const r = await this.call('/charges/' + created.id);
        if (r.status !== 200) { if (++misses >= 5) return net(); continue; }
        misses = 0;
        const s = String(r.json.status);
        if (s === 'CAPTURED') { req.onStage?.('confirming'); return {ok: true, ref: created.id}; }
        if (FAILED.includes(s)) return {ok: false, code: 'declined', message: 'The card was declined. Try the test card again or a different one. You were not charged.'};
        if (CANCELLED.includes(s)) return {ok: false, code: 'cancelled', message: 'The payment was cancelled or expired. You were not charged.'};
      } catch (e) { if (++misses >= 5) return net(); }
    }
    return {ok: false, code: 'timeout', message: 'Still waiting for the payment. If you finished paying, check Orders in a minute. Otherwise try again.'};
  }
}
