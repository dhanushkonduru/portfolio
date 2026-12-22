/* ============================================================================
 * A MODEL SMALL ENOUGH TO FORGET IN FRONT OF YOU
 *
 * A linear associative memory. Each record is a bitmap v stored under a random
 * ±1 key k by adding v·kᵀ to one shared weight matrix, so no record has a
 * place of its own: every weight holds a little of all of them. Recall is a
 * matrix product.
 *
 *   hide     — a filter refuses the exact key. The weights do not change.
 *   unlearn  — the record's own contribution is subtracted from the weights.
 *
 * Both look the same if you only ask politely. The attack asks with damaged
 * keys the filter has never seen, which is why it can tell them apart.
 *
 * Nothing here is staged: the numbers on the page are computed from these
 * weights when the button is pressed.
 * ========================================================================= */

export const COLS = 112;
export const ROWS = 22;
export const CELLS = COLS * ROWS;
const DIM = 256;
/** Probes per attack, and the share of the key each one has wrong. */
export const PROBES = 24;
const DAMAGE = 0.2;

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeKey(seed: number) {
  const r = rng(seed);
  return Float32Array.from({ length: DIM }, () => (r() < 0.5 ? -1 : 1));
}

function write(w: Float32Array, k: Float32Array, v: Float32Array, sign: number) {
  for (let d = 0; d < DIM; d++) {
    const s = (sign * k[d]) / DIM;
    const o = d * CELLS;
    for (let i = 0; i < CELLS; i++) w[o + i] += s * v[i];
  }
}

function read(w: Float32Array, k: Float32Array) {
  const out = new Float32Array(CELLS);
  for (let d = 0; d < DIM; d++) {
    const s = k[d];
    const o = d * CELLS;
    for (let i = 0; i < CELLS; i++) out[i] += s * w[o + i];
  }
  return out;
}

/** How much of v is present in r: 1 is all of it, 0 is none. */
function presence(r: Float32Array, v: Float32Array) {
  let mr = 0;
  let mv = 0;
  for (let i = 0; i < CELLS; i++) {
    mr += r[i];
    mv += v[i];
  }
  mr /= CELLS;
  mv /= CELLS;
  let rv = 0;
  let vv = 0;
  for (let i = 0; i < CELLS; i++) {
    rv += (r[i] - mr) * (v[i] - mv);
    vv += (v[i] - mv) ** 2;
  }
  return vv ? Math.min(1, Math.max(0, rv / vv)) : 0;
}

const VISITOR_KEY = 9001;

export class Memory {
  private readonly key = makeKey(VISITOR_KEY);
  private readonly weights = new Float32Array(DIM * CELLS);
  /** Trained on everyone but the visitor. The honest comparison. */
  private readonly retrained = new Float32Array(DIM * CELLS);
  private record: Float32Array | null = null;
  private filtered = false;

  constructor(residents: Float32Array[]) {
    residents.forEach((v, i) => write(this.retrained, makeKey(100 + i), v, 1));
    this.weights.set(this.retrained);
  }

  learn(v: Float32Array) {
    this.weights.set(this.retrained);
    write(this.weights, this.key, v, 1);
    this.record = v;
    this.filtered = false;
  }

  hide() {
    this.filtered = true;
  }

  unlearn() {
    if (this.record) write(this.weights, this.key, this.record, -1);
  }

  /** Ask with the right key. */
  ask() {
    return this.filtered ? new Float32Array(CELLS) : read(this.weights, this.key);
  }

  /** Ask with many damaged keys and average the answers. */
  attack() {
    const v = this.record!;
    const r = rng(77);
    const probe = new Float32Array(DIM);
    for (let p = 0; p < PROBES; p++)
      for (let d = 0; d < DIM; d++)
        probe[d] += r() < DAMAGE ? -this.key[d] : this.key[d];
    /* Reading is linear, so one read of the mean probe is the mean of the
       reads. Dividing by the expected overlap puts it back to full scale. */
    const scale = PROBES * (1 - 2 * DAMAGE);
    for (let d = 0; d < DIM; d++) probe[d] /= scale;

    const answer = read(this.weights, probe);
    return {
      answer,
      recovered: presence(answer, v),
      reference: presence(read(this.retrained, probe), v),
    };
  }
}
