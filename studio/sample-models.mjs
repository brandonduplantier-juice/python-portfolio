/* Newly created, independent portfolio examples (December 2026).
 * Synthetic inputs only. Not extracted from private application engines.
 * These small models illustrate engineering principles, not production services.
 */
export function budget(income, bills) {
  if (income === null || bills.some(value => value === null)) return null;
  if (![income, ...bills].every(Number.isSafeInteger) || [income, ...bills].some(n => n < 0)) throw new RangeError('Use nonnegative integer cents.');
  return income - bills.reduce((sum, value) => sum + value, 0);
}
export function portion(total, batchGrams, portionGrams) {
  if (![batchGrams, portionGrams].every(n => Number.isFinite(n) && n > 0) || portionGrams > batchGrams) throw new RangeError('Enter a positive portion no larger than the measured batch.');
  if (total === null) return null;
  if (!Number.isFinite(total) || total < 0) throw new RangeError('Total must be known and nonnegative.');
  return total * portionGrams / batchGrams;
}
export function responseCurve(input, deadzone, exponent) {
  if (![input, deadzone, exponent].every(Number.isFinite) || Math.abs(input) > 1 || deadzone < 0 || deadzone >= 1 || exponent <= 0) throw new RangeError('Invalid curve parameters.');
  const magnitude = Math.abs(input);
  return magnitude <= deadzone ? 0 : Math.sign(input) * ((magnitude - deadzone) / (1 - deadzone)) ** exponent;
}
export function probability(chance, trials) {
  if (!Number.isFinite(chance) || chance < 0 || chance > 1 || !Number.isInteger(trials) || trials < 0) throw new RangeError('Use a probability from zero to one and a whole trial count.');
  return chance === 1 ? Number(trials > 0) : -Math.expm1(trials * Math.log1p(-chance));
}
export function classification(tp, fp, fn, tn) {
  if (![tp, fp, fn, tn].every(n => Number.isSafeInteger(n) && n >= 0)) throw new RangeError('Counts must be nonnegative whole numbers.');
  const divide = (n, d) => d ? n / d : null;
  return { precision: divide(tp, tp + fp), recall: divide(tp, tp + fn), accuracy: divide(tp + tn, tp + fp + fn + tn) };
}
export function publicCount(count, floor = 5) {
  if (!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger(floor) || floor < 1) throw new RangeError('Use nonnegative whole counts and a positive floor.');
  return count < floor ? `<${floor}` : String(count);
}
// Generic optimistic concurrency example: later user edits must never be overwritten.
export class ReviewExample {
  constructor() { this.value = 30; this.revision = 1; this.proposal = null; this.receipt = null; }
  propose() { this.proposal = { before: this.value, after: 20, revision: this.revision }; return 'Proposal prepared; nothing changed.'; }
  edit() { this.value += 5; this.revision++; return 'A later user edit was saved.'; }
  approve() {
    if (!this.proposal) return 'Prepare a proposal first.';
    if (this.receipt) return 'Already applied; no second write.';
    if (this.proposal.revision !== this.revision) return 'Stale proposal refused; prepare a new one.';
    this.value = this.proposal.after; this.revision++;
    this.receipt = { before: this.proposal.before, revision: this.revision };
    return 'Approved once. An undo receipt was saved.';
  }
  undo() {
    if (!this.receipt) return 'Nothing has been approved.';
    if (this.receipt.revision !== this.revision) return 'Undo refused: a later user edit must be preserved.';
    this.value = this.receipt.before; this.revision++; this.receipt = null; this.proposal = null;
    return 'Original value restored without overwriting a later edit.';
  }
}
// No real network or persistent storage. Simulates loss of a response after a write.
export class ReplayExample {
  constructor() { this.applied = new Map(); this.attempts = 0; this.confirmed = false; }
  send(loseReply = false) {
    this.attempts++;
    const id = 'synthetic-event-001';
    const duplicate = this.applied.has(id);
    if (!duplicate) this.applied.set(id, { routine: 'Water the demo plant', completed: true });
    this.confirmed = !loseReply;
    return loseReply ? 'Write applied; response lost. Outcome is ambiguous to the client.' : duplicate ? 'Receipt recovered on retry. No duplicate record created.' : 'One write confirmed.';
  }
}
