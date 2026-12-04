// Payment gateway seam. TestGateway is a local stand-in with no network. TapGateway (src/tapGateway.ts) talks to Tap Payments in test mode through server/.
export type FailCode = 'declined' | 'limit' | 'duplicate' | 'cancelled' | 'failed' | 'timeout' | 'network';
export type ChargeResult = {ok: true; ref: string} | {ok: false; code: FailCode; message: string};
export type PayStage = 'creating' | 'awaiting' | 'confirming';
export type ChargeReq = {amountMinor: number; methodId: string; idempotencyKey: string; onStage?: (s: PayStage) => void};
export interface PaymentGateway {
  readonly mode: 'test';
  readonly kind: 'local' | 'tap';
  readonly label: string;
  charge(req: ChargeReq): Promise<ChargeResult>;
}
export const TEST_MAX_MINOR = 500000;
export class TestGateway implements PaymentGateway {
  readonly mode = 'test' as const;
  readonly kind = 'local' as const;
  readonly label = 'Test gateway: no real charge is made';
  private seen = new Map<string, ChargeResult>();
  async charge(req: ChargeReq): Promise<ChargeResult> {
    const prev = this.seen.get(req.idempotencyKey);
    if (prev) return prev;
    let r: ChargeResult;
    if (req.amountMinor > TEST_MAX_MINOR) r = {ok: false, code: 'limit', message: 'Test gateway limit is $5,000.00 per order.'};
    else if (req.amountMinor % 100 === 13) r = {ok: false, code: 'declined', message: 'Test decline: amounts ending in .13 are declined on purpose.'};
    else r = {ok: true, ref: 'test_' + req.idempotencyKey};
    this.seen.set(req.idempotencyKey, r);
    return r;
  }
}
