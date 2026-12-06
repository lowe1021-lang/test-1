// A pure model of an option-free, annual-pay fixed-coupon bond.
// Everything the figure shows (cam shape, ruler slope, dial reading, readout) is computed here.

export const BOND = { face: 100, years: 10, coupon: 0.04, base: 0.04 };

export function cashFlows({ face, years, coupon } = BOND) {
  return Array.from({ length: years }, (_, i) => [i + 1, face * coupon + (i + 1 === years ? face : 0)]);
}

// Price at annual yield y (annual compounding).
export function price(y, bond = BOND) {
  return cashFlows(bond).reduce((sum, [t, cf]) => sum + cf / (1 + y) ** t, 0);
}

// Macaulay duration (years), modified duration, and convexity (years^2), annual compounding.
export function measures(y = BOND.base, bond = BOND) {
  const flows = cashFlows(bond);
  const p = price(y, bond);
  const macaulay = flows.reduce((sum, [t, cf]) => sum + (t * cf) / (1 + y) ** t, 0) / p;
  const modified = macaulay / (1 + y);
  const convexity = flows.reduce((sum, [t, cf]) => sum + (t * (t + 1) * cf) / (1 + y) ** (t + 2), 0) / p;
  return { price: p, macaulay, modified, convexity, dv01: (modified * p) / 10000 };
}

const BASE = measures(BOND.base);

// Everything at a yield change dy (decimal, e.g. 0.01 for +100 bp) from the base yield.
export function at(dy, bond = BOND) {
  const { price: p0, modified, convexity } = bond === BOND ? BASE : measures(bond.base, bond);
  const truth = price(bond.base + dy, bond);
  const durationEst = p0 * (1 - modified * dy); // first-order: the tangent line
  const convexityTerm = 0.5 * convexity * p0 * dy * dy; // second-order term, always >= 0
  const gap = truth - durationEst; // what the dial reads: cam above ruler
  const residual = truth - (durationEst + convexityTerm); // error left after duration + convexity
  return { y: bond.base + dy, dy, bp: dy * 10000, price: truth, durationEst, convexityTerm, gap, residual };
}

export const BASE_MEASURES = BASE;
