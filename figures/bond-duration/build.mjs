import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "../../.claude/skills/anatomy/kit/iso-kit.mjs";
import { kitScript } from "../../.claude/skills/anatomy/scripts/inline-kit.mjs";
import { BOND, BASE_MEASURES, at } from "./model.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";

const WIDTH = 600;
const HEIGHT = 390;

// ---- Mapping from the bond to the bench ----------------------------------------------------
// x: yield. 0.4 world units per basis point; the carriage travels ±300 bp (1% to 7%).
// z: price. VS world units per point of price above the cam's datum.
// The cam's bend (the gap between cam and ruler) is drawn EXAG times its true size so it can be
// seen; the ruler's slope and the base point are true to scale. The dial and readout use true values.
const BPU = 0.4;
const RANGE = 300;
const VS = 1.3;
const EXAG = 3;
const CAM_Z0 = 6;
const DATUM = 66;
const zOf = (priceDrawn) => CAM_Z0 + (priceDrawn - DATUM) * VS;
const camTop = (x) => {
  const m = at(x / BPU / 10000);
  return zOf(m.durationEst + EXAG * m.gap);
};
const rulerTop = (x) => zOf(at(x / BPU / 10000).durationEst);
const F0 = camTop(0);
const SLOPE = (rulerTop(1) - rulerTop(-1)) / 2; // world dz/dx of the ruler = -D_mod * P0 per unit of yield, scaled

// ---- Layout (world units, x along the yield axis, y toward the viewer, z up) ---------------
const PLATE = { x: -176, y: -54, w: 352, d: 118, r: 8 };
const PLATE_H = 12;
const FOOT_H = 5;

const CAM = { x0: -132, x1: 132, y0: -27, y1: -21, h: 24 };
const POSTS = [-120, -80, -40, 0, 40, 80, 120];
const BAR = { x: -140, y: -36, w: 280, d: 15, r: 1.5 };
const RULER = { x0: -137, x1: 137, y0: -21, y1: -18, w: 7 };
const PIVOT_R = 2.6;
const STYLUS_Y = (CAM.y0 + CAM.y1) / 2;
const PLUNGER_Y = (RULER.y0 + RULER.y1) / 2;

const RAILS = [8, 30];
const RAIL_FROM = -158;
const RAIL_TO = 152;
const CARRIAGE = { x: -30, y: 4, w: 54, d: 36, r: 3 };
const BLOCK_Z = 3;
const CAR_Z = 7;
const CAR_TOP = 12;
const COLUMN = { x: -27, y: 10, w: 10, d: 10, r: 1 };
const COLUMN_TOP = 132;
const SLIDER = { x: -17, y: 9, w: 19, d: 12, r: 1 };
const SLIDER_H = 12;
const ARM = { x: -3, y: -31, w: 6, d: 44, r: 1.5 };
const GAUGE_R = 15;
const GAUGE_H = 8;
const STRIP = { x: -132, y: 47, w: 264, d: 7, r: 1 };

// The moving head is built at x = 0 (the base yield), at the base heights.
const S0 = F0 + 2; // slider bottom
const ARM_Z = S0 + 8; // arm bottom
const ARM_TOP = S0 + SLIDER_H;
const LUG_TOP = ARM_TOP + 3;
const GAUGE_TOP = LUG_TOP + GAUGE_H;
const PER_TURN = 5; // one turn of the needle = 5.00 points of price

const xLow = -RANGE * BPU;
const P = k.fitProjection(
  [
    ...k.boxCorners(PLATE, -PLATE_H - FOOT_H, 0),
    [xLow + COLUMN.x, COLUMN.y, COLUMN_TOP + 2],
    [xLow + GAUGE_R, PLUNGER_Y, camTop(xLow) - F0 + GAUGE_TOP],
    [xLow - GAUGE_R, PLUNGER_Y, camTop(xLow) - F0 + GAUGE_TOP],
  ],
  WIDTH,
  HEIGHT,
  { pad: 26, azimuth: 60 },
);
const CAMERA = k.cameraOf(P);
const VIEW = [CAMERA.cosA * CAMERA.cosE, CAMERA.sinA * CAMERA.cosE, CAMERA.sinE];

const at3 = (point) => k.iso(point, P);
const S = (paths, style) => k.solidSvg(paths, style);
const L = (d, style) => k.lineSvg(d, style);
const D = (points, style) => k.dotsSvg(points, style);
const byDepth = (points) => [...points].sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));

// ---- A prism along y: any (x, z) polygon, from y0 (back) to y1 (front) ----------------------
const area2 = (pts) => pts.reduce((sum, [ax, ay], i) => {
  const [bx, by] = pts[(i + 1) % pts.length];
  return sum + ax * by - bx * ay;
}, 0);
const orient = (pts) => (area2(pts) < 0 ? [...pts].reverse() : pts);
function runs(flags, want) {
  const n = flags.length;
  const start = flags.findIndex((flag, i) => flag !== flags[(i + n - 1) % n]);
  if (start < 0) return flags[0] === want ? [Array.from({ length: n + 1 }, (_, i) => i % n)] : [];
  const out = [];
  let run = null;
  for (let s = 0; s < n; s++) {
    const i = (start + s) % n;
    if (flags[i] === want) {
      if (!run) run = [i];
      run.push((i + 1) % n);
    } else if (run) {
      out.push(run);
      run = null;
    }
  }
  if (run) out.push(run);
  return out;
}
function prismY(poly, y0, y1, { up = 0.55 } = {}) {
  const n = poly.length;
  const ccw = area2(poly) > 0;
  const normals = poly.map(([ax, az], i) => {
    const [bx, bz] = poly[(i + 1) % n];
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz) || 1;
    return ccw ? [dz / len, -dx / len] : [-dz / len, dx / len];
  });
  const facing = normals.map(([nx, nz]) => nx * VIEW[0] + nz * VIEW[2] > 1e-9);
  const front = poly.map(([x, z]) => at3([x, y1, z]));
  const back = poly.map(([x, z]) => at3([x, y0, z]));
  const quad = (i) => {
    const j = (i + 1) % n;
    return k.pathOf(orient([front[i], front[j], back[j], back[i]]), true);
  };
  const shadeOf = (nx, ny) => Math.min(3, Math.max(0, Math.floor(((nx * -CAMERA.sinA + ny * CAMERA.cosA + 1) / 2) * 4)));
  const shades = [[], [], [], []];
  const top = [];
  const fill = [k.pathOf(orient(front), true)];
  shades[shadeOf(0, 1)].push(k.pathOf(orient(front), true));
  for (let i = 0; i < n; i++) {
    if (!facing[i]) continue;
    fill.push(quad(i));
    if (normals[i][1] > up) top.push(quad(i));
    else shades[shadeOf(normals[i][0], 0)].push(quad(i));
  }
  const outline = [];
  const crease = [];
  for (const run of runs(facing, false)) outline.push(k.pathOf(run.map((i) => front[i])));
  for (const run of runs(facing, true)) {
    outline.push(k.pathOf(run.map((i) => back[i])));
    crease.push(k.pathOf(run.map((i) => front[i])));
  }
  for (let i = 0; i < n; i++) if (facing[(i + n - 1) % n] !== facing[i]) outline.push(k.pathOf([front[i], back[i]]));
  return { fill: fill.join(""), outline: outline.join(""), crease: crease.join(""), top: top.join(""), shades: shades.map((list) => list.join("")) };
}
const circleXZ = (cx, cz, r, steps = 28) => Array.from({ length: steps }, (_, i) => {
  const a = (i / steps) * Math.PI * 2;
  return [cx + r * Math.cos(a), cz + r * Math.sin(a)];
});
// Knurl lines on a cylinder whose axis runs along y: only the generators that face the viewer.
function knurlY(cx, cz, r, y0, y1, count, inset = 0.35) {
  const out = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const nx = Math.cos(a);
    const nz = Math.sin(a);
    if (nx * VIEW[0] + nz * VIEW[2] < 0.2) continue;
    out.push(k.segment([cx + r * nx, y0 + inset, cz + r * nz], [cx + r * nx, y1 - inset, cz + r * nz], P));
  }
  return out.join("");
}
// A circle on a face of constant y.
const ringY = (cx, y, cz, r, steps = 24) => k.pathOf(circleXZ(cx, cz, r, steps).map(([x, z]) => at3([x, y, z])), true);

// ---- Base ----------------------------------------------------------------------------------
function base() {
  const out = [`<path class="iso-halo" d="${k.haloOf(PLATE, -PLATE_H - FOOT_H, PLATE_H, P)}"/>`];
  for (const [x, y] of byDepth(k.corners(PLATE, 22))) {
    out.push(S(k.cylinder(x, y, 7, -PLATE_H - FOOT_H, 1.6, P, 28), { tone: "lo" }));
    out.push(S(k.cylinder(x, y, 5.4, -PLATE_H - FOOT_H + 1.6, FOOT_H - 1.6, P, 28), { tone: "mid" }));
  }
  out.push(S(k.slabOf(PLATE, -PLATE_H, PLATE_H, P, 8, 1.6), { tone: "mid" }));
  out.push(L(k.planOutline(k.insetPlan(PLATE, 5), 0, P), { tone: "lo" }));
  const screws = k.corners(PLATE, 10);
  out.push(L(screws.map(([x, y]) => k.ring(x, y, 2.2, 0, P, 16)).join(""), { tone: "lo" }));
  out.push(D(screws.map(([x, y]) => at3([x, y, 0])), { size: 0.5 }));
  // Yield scale: a tick every 25 bp, a major tick every 100 bp (1%, 2% ... 7%); the base yield is the hi mark.
  out.push(S(k.slabOf(STRIP, 0, 0.6, P, 3), { tone: "lo", crease: "none" }));
  const edge = STRIP.y + 0.6;
  const ticks = k.topTicks(-RANGE * BPU, RANGE * BPU, 25 * BPU, 4, edge, 0.6, [2, 3.6], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(L(k.lineOnTop([0, edge], [0, edge + 5.2], 0.6, P), { tone: "hi" }));
  out.push(D([at3([STRIP.x + 2, STRIP.y + 3.5, 0.6]), at3([STRIP.x + STRIP.w - 2, STRIP.y + 3.5, 0.6])], { size: 0.45 }));
  // Label plate (bond particulars, as rule lines standing for text).
  const label = { x: 138, y: 42, w: 26, d: 16, r: 1.2 };
  out.push(S(k.slabOf(label, 0, 0.8, P, 4), { tone: "lo", crease: "none" }));
  out.push(L(k.planOutline(k.insetPlan(label, 1.6), 0.8, P), { tone: "faint" }));
  [[4, 20], [8, 15], [12, 18]].forEach(([dy, len]) => out.push(L(k.lineOnTop([label.x + 4, label.y + dy], [label.x + 4 + len * 0.9, label.y + dy], 0.8, P), { tone: "lo", free: true })));
  out.push(D([at3([label.x + 2, label.y + 2, 0.8]), at3([label.x + label.w - 2, label.y + label.d - 2, 0.8])], { size: 0.4 }));
  return out.join("");
}

// ---- Cam: its top edge is the price-yield curve; the ruler: the tangent at the base yield ---
function camBench() {
  const out = [];
  out.push(S(k.slabOf(BAR, 0, CAM_Z0, P, 3, 0.6), { tone: "mid" }));
  out.push(D([-136, -100, -60, -20, 20, 60, 100, 136].map((x) => at3([x, BAR.y + 3, CAM_Z0])), { size: 0.45 }));
  out.push(k.faceTextSvg(k.sideMatrix([-74, BAR.y + BAR.d], 1.8, P, "left"), "10Y \u00b7 4% ANNUAL \u00b7 FACE 100", { size: 3, tone: "lo" }));
  // Posts on feet carry the cam strip.
  for (const px of POSTS) {
    const foot = { x: px - 5, y: CAM.y0 - 2, w: 10, d: 8, r: 0.8 };
    out.push(S(k.slabOf(foot, CAM_Z0, 2.4, P, 2, 0.4), { tone: "mid" }));
    out.push(D([at3([px - 3.2, foot.y + 4, CAM_Z0 + 2.4]), at3([px + 3.2, foot.y + 4, CAM_Z0 + 2.4])], { size: 0.4 }));
    const post = { x: px - 2.5, y: CAM.y0 + 0.5, w: 5, d: 4.5, r: 0.6 };
    out.push(S(k.slabOf(post, CAM_Z0 + 2.4, camTop(px) - CAM.h + 1 - CAM_Z0 - 2.4, P, 2, 0.3), { tone: "mid" }));
  }
  // The cam: a strip whose top edge is machined to the (drawn) price-yield curve.
  const top = [];
  const bottom = [];
  for (let x = CAM.x1; x >= CAM.x0 - 1e-9; x -= 1) top.push([x, camTop(x)]);
  for (let x = CAM.x0; x <= CAM.x1 + 1e-9; x += 6) bottom.push([x, camTop(x) - CAM.h]);
  const cam = prismY([...bottom, ...top], CAM.y0, CAM.y1);
  const screws = POSTS.map((x) => [x, camTop(x) - CAM.h + 3.2]);
  // Graduations every 25 bp hanging from the machined edge, longer every 100 bp, the base yield hi.
  const marks = (edgeZ, face, skip = []) => {
    const minor = [];
    const major = [];
    for (let bp = -RANGE; bp <= RANGE; bp += 25) {
      const x = bp * BPU;
      if (bp === 0 || skip.some(([a, b]) => x > a && x < b)) continue;
      const big = bp % 100 === 0;
      (big ? major : minor).push(k.segment([x, face, edgeZ(x)], [x, face, edgeZ(x) - (big ? 2.6 : 1.3)], P));
    }
    return L(minor.join(""), { tone: "lo" }) + L(major.join(""), { tone: "mid" });
  };
  const camMarks = marks(camTop, CAM.y1) + L(k.segment([0, CAM.y1, F0], [0, CAM.y1, F0 - 3.4], P), { tone: "hi" });
  out.push(S(cam, { tone: "hi", lit: true, crease: "lo", inner: L(screws.map(([x, z]) => ringY(x, CAM.y1, z, 1.5, 16)).join(""), { tone: "lo" }) + camMarks }));
  out.push(D(screws.map(([x, z]) => at3([x, CAM.y1, z])), { size: 0.5 }));
  // The ruler: a straightedge whose top edge is the duration line.
  const len = Math.hypot(1, SLOPE);
  const nrm = [-SLOPE / len, 1 / len]; // up-normal of the top edge in (x, z)
  const tan = [1 / len, SLOPE / len];
  const ends = [RULER.x0, RULER.x1].map((x) => [x, rulerTop(x)]);
  const c = 1.2;
  const rp = (p, t, s) => [p[0] + tan[0] * t - nrm[0] * s, p[1] + tan[1] * t - nrm[1] * s];
  const [a, b] = ends;
  const rulerPoly = [rp(a, c, RULER.w), rp(b, -c, RULER.w), rp(b, 0, RULER.w - c), rp(b, 0, c), rp(b, -c, 0), rp(a, c, 0), rp(a, 0, c), rp(a, 0, RULER.w - c)];
  const ruler = prismY(rulerPoly, RULER.y0, RULER.y1);
  const holes = [RULER.x0 + 7, RULER.x1 - 7].map((x) => rp([x, rulerTop(x)], 0, RULER.w / 2));
  const rulerMarks = marks(rulerTop, RULER.y1, [[RULER.x0 - 1, RULER.x0 + 10], [RULER.x1 - 10, RULER.x1 + 1]]);
  out.push(S(ruler, { tone: "hi", inner: L(holes.map(([x, z]) => ringY(x, RULER.y1, z, 1.2, 14)).join(""), { tone: "lo" }) + rulerMarks }));
  out.push(D(holes.map(([x, z]) => at3([x, RULER.y1, z])), { size: 0.4, tone: "lo" }));
  // Pivot: a boss and a knurled clamp knob on the pin through the ruler at the base yield.
  const [px, pz] = rp([0, rulerTop(0)], 0, 3.6);
  out.push(S(prismY(circleXZ(px, pz, PIVOT_R + 0.6, 28), RULER.y1, RULER.y1 + 1.4), { tone: "mid" }));
  out.push(S(prismY(circleXZ(px, pz, PIVOT_R, 28), RULER.y1 + 1.4, RULER.y1 + 4.6), { tone: "mid", inner: L(knurlY(px, pz, PIVOT_R, RULER.y1 + 1.4, RULER.y1 + 4.6, 22), { tone: "lo" }) }));
  out.push(L(ringY(px, RULER.y1 + 4.6, pz, 0.8, 12), { tone: "mid" }));
  return out.join("");
}

// ---- Rails and carriage ------------------------------------------------------------------
function rails() {
  const out = [];
  for (const y of RAILS) {
    out.push(S(k.slabOf({ x: RAIL_FROM, y, w: RAIL_TO - RAIL_FROM, d: 4, r: 1 }, 0, BLOCK_Z, P, 3, 0.4), { tone: "mid" }));
    out.push(D([RAIL_FROM + 6, -60, 40, RAIL_TO - 6].map((x) => at3([x, y + 2, BLOCK_Z])), { size: 0.4 }));
  }
  for (const x of [RAIL_FROM - 5, RAIL_TO]) {
    out.push(S(k.slabOf({ x, y: RAILS[0] - 3, w: 5, d: RAILS[1] - RAILS[0] + 10, r: 1.2 }, 0, 7, P, 3, 0.5), { tone: "mid" }));
    out.push(D([at3([x + 2.5, RAILS[0] + 2, 7]), at3([x + 2.5, RAILS[1] + 2, 7])], { size: 0.45 }));
  }
  return out.join("");
}

function carriage() {
  const out = [`<path class="iso-halo" d="${k.haloOf(k.insetPlan(CARRIAGE, 3), BLOCK_Z, 0.1, P)}" style="filter:blur(4px)"/>`];
  for (const [bx, by] of byDepth([[-26, RAILS[0] - 2], [8, RAILS[0] - 2], [-26, RAILS[1] - 2], [8, RAILS[1] - 2]])) {
    const plan = { x: bx, y: by, w: 14, d: 8, r: 1 };
    out.push(S(k.slabOf(plan, BLOCK_Z, CAR_Z - BLOCK_Z, P, 2, 0.4), { tone: "mid" }));
  }
  out.push(S(k.slabOf(CARRIAGE, CAR_Z, CAR_TOP - CAR_Z, P, 5, 0.6), { tone: "mid" }));
  out.push(D([-24, -10, 4, 18].map((x) => at3([x, CARRIAGE.y + CARRIAGE.d - 2.6, CAR_TOP])), { size: 0.4, tone: "lo" }));
  out.push(D([[-19, RAILS[0] + 2], [15, RAILS[0] + 2], [-19, RAILS[1] + 2], [15, RAILS[1] + 2]].map(([x, y]) => at3([x, y, CAR_TOP])), { size: 0.45 }));
  // Pointer onto the yield scale: a bracket down the carriage's front face and a tongue just above the strip.
  const fy = CARRIAGE.y + CARRIAGE.d;
  const tongue = { x: -1.3, y: fy - 2, w: 2.6, d: STRIP.y + 3.4 - (fy - 2), r: 0.8 };
  out.push(S(k.slabOf(tongue, 1.3, 0.8, P, 2), { tone: "mid", crease: "none" }));
  out.push(L(k.lineOnTop([0, fy + 2], [0, tongue.y + tongue.d - 0.4], 2.1, P), { tone: "hi", free: "end" }));
  out.push(S(k.slabOf({ x: -2.2, y: fy - 1, w: 4.4, d: 3, r: 0.6 }, 1.3, CAR_TOP - 1.3, P, 2, 0.3), { tone: "mid" }));
  out.push(D([at3([0, fy + 2, CAR_TOP - 2.6])], { size: 0.4 }));
  // Handle.
  const handle = [CARRIAGE.x + CARRIAGE.w - 8, CARRIAGE.y + CARRIAGE.d + 3];
  out.push(S(k.slabOf({ x: handle[0] - 2, y: CARRIAGE.y + CARRIAGE.d - 1, w: 4, d: 4, r: 1 }, CAR_Z + 1, 3, P, 2), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(handle[0], handle[1] + 1, 3, CAR_Z, 5, P, 20), { tone: "mid" }));
  out.push(L(k.knurl(handle[0], handle[1] + 1, 3, CAR_Z, CAR_Z + 5, 18, P), { tone: "lo" }));
  // Column: a square post on a flange, with a cap, and a groove down its front face.
  const flange = k.insetPlan(COLUMN, -3);
  out.push(S(k.slabOf(flange, CAR_TOP, 3, P, 3, 0.5), { tone: "mid" }));
  out.push(D(k.corners(flange, 1.6).map(([x, y]) => at3([x, y, CAR_TOP + 3])), { size: 0.4 }));
  const cx = COLUMN.x + COLUMN.w / 2;
  out.push(S(k.slabOf(COLUMN, CAR_TOP + 3, COLUMN_TOP - CAR_TOP - 3, P, 2, 0.4), { tone: "mid", inner: L(k.segment([cx, COLUMN.y + COLUMN.d, CAR_TOP + 3], [cx, COLUMN.y + COLUMN.d, COLUMN_TOP], P), { tone: "faint" }) }));
  out.push(S(k.slabOf(k.insetPlan(COLUMN, -1), COLUMN_TOP, 2.4, P, 2, 0.4), { tone: "mid" }));
  out.push(D([at3([cx, COLUMN.y + COLUMN.d / 2, COLUMN_TOP + 2.4])], { size: 0.5 }));
  return out.join("");
}

// ---- The moving head: slider, arm, stylus on the cam, plunger on the ruler, dial gauge ------
function head() {
  const out = [];
  // Stylus: follows the cam's edge.
  out.push(S(k.cylinder(0, STYLUS_Y, 0.9, F0 + 1.2, ARM_Z - F0 - 1.2, P, 14), { tone: "mid", crease: "none" }));
  out.push(S(k.cylinder(0, STYLUS_Y, 1.5, F0, 1.2, P, 18), { tone: "mid" }));
  out.push(S(k.cylinder(0, STYLUS_Y, 1.9, ARM_Z - 2.2, 2.2, P, 18), { tone: "mid" }));
  // Plunger: rests on the ruler; rebuilt every frame as the gap changes.
  out.push(`<g data-part="plunger"></g>`);
  out.push(S(k.cylinder(0, PLUNGER_Y, 2.1, ARM_Z - 2.6, 2.6, P, 20), { tone: "mid" }));
  out.push(L(k.sideArc(0, PLUNGER_Y, 2.1, ARM_Z - 1.3, P, 12), { tone: "faint" }));
  // Arm.
  out.push(S(k.slabOf(ARM, ARM_Z, ARM_TOP - ARM_Z, P, 3, 0.5), { tone: "mid" }));
  out.push(D([at3([0, ARM.y + 2.4, ARM_TOP]), at3([0, ARM.y + ARM.d - 6, ARM_TOP])], { size: 0.45 }));
  // Slider on the column's +x face, with a knurled lock screw on its front.
  out.push(S(k.slabOf(SLIDER, S0, SLIDER_H, P, 2, 0.5), { tone: "mid", inner: L(k.sideSeam(SLIDER, S0 + 4, P, 2), { tone: "faint" }) }));
  out.push(D([at3([SLIDER.x + 2, SLIDER.y + 2, ARM_TOP]), at3([SLIDER.x + 2, SLIDER.y + SLIDER.d - 2, ARM_TOP])], { size: 0.4 }));
  const lx = SLIDER.x + SLIDER.w / 2;
  const lz = S0 + 6;
  const fy = SLIDER.y + SLIDER.d;
  out.push(S(prismY(circleXZ(lx, lz, 1.4, 16), fy, fy + 2), { tone: "mid", crease: "none" }));
  out.push(S(prismY(circleXZ(lx, lz, 3, 26), fy + 2, fy + 5.5), { tone: "mid", inner: L(knurlY(lx, lz, 3, fy + 2, fy + 5.5, 22), { tone: "lo" }) }));
  // Dial gauge, face up, on a lug on the arm.
  const [x, y] = [0, PLUNGER_Y];
  out.push(S(k.cylinder(x, y, 3.4, ARM_TOP, LUG_TOP - ARM_TOP, P, 20), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x + GAUGE_R - 1, y: y - 2.2, w: 4.4, d: 4.4, r: 1.1 }, LUG_TOP + 1.8, 4.4, P, 3), { tone: "mid" }));
  out.push(S(k.slabOf({ x: x + GAUGE_R + 3, y: y - 3, w: 2.4, d: 6, r: 1.1 }, LUG_TOP + 1.2, 5.6, P, 3), { tone: "mid" }));
  out.push(S(k.cylinder(x, y, GAUGE_R, LUG_TOP, GAUGE_H, P, 64, 0.7), { tone: "hi", crease: "lo" }));
  out.push(L(k.knurl(x, y, GAUGE_R, GAUGE_TOP - 3, GAUGE_TOP, 72, P, 0.3), { tone: "lo" }));
  out.push(L(k.sideArc(x, y, GAUGE_R, GAUGE_TOP - 3, P, 40), { tone: "faint" }));
  out.push(L(k.ring(x, y, GAUGE_R - 1.6, GAUGE_TOP, P, 64), { tone: "lo" }));
  const ticks = k.radialTicks(x, y, GAUGE_R - 1.6, 50, 5, GAUGE_TOP, [1.1, 2.3], P);
  out.push(L(ticks.minor, { tone: "lo" }), L(ticks.major, { tone: "mid" }));
  out.push(L(k.lineOnTop([x, y - (GAUGE_R - 1.6)], [x, y - (GAUGE_R - 4.6)], GAUGE_TOP, P), { tone: "hi" }));
  out.push(L(k.ring(x, y, 1.2, GAUGE_TOP, P, 16), { tone: "mid" }));
  out.push(`<path data-part="needle" class="iso-line" data-tone="hi" data-free="start" d="${needleAt(0)}" style="stroke-width:1.1"/>`);
  out.push(D([at3([x, y, GAUGE_TOP])], { size: 0.7, tone: "hi" }));
  return out.join("");
}

const needleAt = (turn) => {
  const angle = turn * Math.PI * 2;
  const r = GAUGE_R - 3.2;
  return k.lineOnTop([-Math.sin(angle) * 2.6, PLUNGER_Y + Math.cos(angle) * 2.6], [Math.sin(angle) * r, PLUNGER_Y - Math.cos(angle) * r], GAUGE_TOP + 0.2, P);
};

const plungerSvg = (gapDrawn) => {
  const tip = F0 - gapDrawn;
  return S(k.cylinder(0, PLUNGER_Y, 1.6, tip, 1.2, P, 16), { tone: "hi" }) + S(k.cylinder(0, PLUNGER_Y, 0.95, tip + 1.2, ARM_Z - tip - 1.2, P, 14), { tone: "hi", crease: "none" });
};

const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label:
    "A cam bench. A cam plate stands on a base; its top edge is machined to the price-yield curve of an example 10-year 4% annual bond. A straight ruler, pinned at the 4% base yield, lies tangent to the cam: it is the duration estimate. A carriage slides along a yield scale; a stylus on its head rides the cam while a dial gauge's plunger rests on the ruler, so the dial reads the gap between true price and the duration estimate, which is the convexity effect.",
  body: [
    base(),
    camBench(),
    rails(),
    `<g data-part="carriage">${carriage()}</g>`,
    `<g data-part="head">${head()}</g>`,
  ],
});

// ---- Live -------------------------------------------------------------------------------
const modelSource = readFileSync(join(HERE, "model.mjs"), "utf8").replace(/^export /gm, "");
const live = `
${modelSource}
const P = ${JSON.stringify(P)};
const BPU = ${BPU}, RANGE = ${RANGE}, VS = ${VS}, EXAG = ${EXAG}, CAM_Z0 = ${CAM_Z0}, DATUM = ${DATUM};
const F0 = ${F0}, ARM_Z = ${ARM_Z}, GAUGE_R = ${GAUGE_R}, GAUGE_TOP = ${GAUGE_TOP}, PLUNGER_Y = ${PLUNGER_Y}, PER_TURN = ${PER_TURN};
const zOf = (priceDrawn) => CAM_Z0 + (priceDrawn - DATUM) * VS;
const S = (paths, style) => solidSvg(paths, style);
const needleAt = ${needleAt.toString().replace("k.lineOnTop", "lineOnTop")};
const plungerSvg = ${plungerSvg.toString().replace(/k\.cylinder/g, "cylinder")};
const stage = document.querySelector(".iso-stage");
const svg = stage.querySelector("svg");
const carriage = svg.querySelector('[data-part="carriage"]');
const head = svg.querySelector('[data-part="head"]');
const plunger = svg.querySelector('[data-part="plunger"]');
const needle = svg.querySelector('[data-part="needle"]');
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const fmt = (v) => (Math.abs(v) < 0.005 ? "0.00" : (v < 0 ? "\\u2212" : "") + Math.abs(v).toFixed(2));
const signed = (v, d = 2) => (Math.abs(v) < 0.5 * 10 ** -d ? (0).toFixed(d) : (v < 0 ? "\\u2212" : "+") + Math.abs(v).toFixed(d));
let bp = 0, target = 0, frame = 0, last = 0, clock = 0, touring = true, visible = false, idleTimer = 0, dragging = false;
const tourAt = (t) => 280 * Math.sin((2 * Math.PI * t) / 14);
function textOf(m) {
  return "y " + (m.y * 100).toFixed(2) + "% \\u00b7 \\u0394y " + signed(m.bp, 0) + " bp \\u00b7 price " + m.price.toFixed(2) + "\\n" +
    "dur. est. " + m.durationEst.toFixed(2) + " \\u00b7 cvx " + signed(m.convexityTerm) + " \\u00b7 resid " + signed(m.residual);
}
function describe() {
  const m = at(target / 10000);
  stage.setAttribute("aria-valuenow", String(Math.round(target)));
  stage.setAttribute("aria-valuetext", "yield " + (m.y * 100).toFixed(2) + " percent, " + signed(m.bp, 0) + " basis points; price " + m.price.toFixed(2) + ", duration estimate " + m.durationEst.toFixed(2) + ", gap " + m.gap.toFixed(2));
}
function draw() {
  const m = at(bp / 10000);
  const x = bp * BPU;
  const lift = zOf(m.durationEst + EXAG * m.gap) - F0;
  carriage.setAttribute("transform", translateAlong(P, [x, 0, 0]));
  head.setAttribute("transform", translateAlong(P, [x, 0, lift]));
  plunger.innerHTML = plungerSvg(EXAG * m.gap * VS);
  needle.setAttribute("d", needleAt(m.gap / PER_TURN));
  const text = textOf(m);
  if (readout.textContent !== text) readout.textContent = text;
}
function tick(now) {
  const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
  last = now;
  const calm = still.matches;
  if (touring) { clock += dt; target = tourAt(clock); }
  bp = calm ? target : bp + (target - bp) * (1 - Math.exp(-dt / 0.3));
  if (Math.abs(target - bp) < 0.02) bp = target;
  draw();
  const settled = !touring && bp === target;
  frame = visible && !settled ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!frame && visible) { last = 0; frame = requestAnimationFrame(tick); } };
const quiet = () => { clearTimeout(idleTimer); idleTimer = setTimeout(() => { if (dragging) return quiet(); touring = !still.matches; clock = Math.asin(clamp(bp / 280, -1, 1)) * 14 / (2 * Math.PI); run(); }, 3600); };
const steer = (next) => { touring = false; target = clamp(next, -RANGE, RANGE); describe(); quiet(); run(); };
new IntersectionObserver((entries) => { visible = entries[entries.length - 1].isIntersecting; if (visible) run(); }, { rootMargin: "120px 0px" }).observe(stage);
if (still.matches) touring = false;
const unitX = axisVector(P, [1, 0, 0])[0];
const x0 = iso([0, PLUNGER_Y, 0], P)[0];
const fromPointer = (event) => {
  const box = svg.getBoundingClientRect();
  const sx = ((event.clientX - box.left) / box.width) * ${WIDTH};
  return ((sx - x0) / unitX) / BPU;
};
stage.addEventListener("pointerdown", (event) => { dragging = true; stage.setPointerCapture?.(event.pointerId); steer(fromPointer(event)); });
stage.addEventListener("pointermove", (event) => { if (dragging || event.pointerType === "mouse") steer(fromPointer(event)); });
const release = (event) => { dragging = false; stage.releasePointerCapture?.(event.pointerId); };
stage.addEventListener("pointerup", release);
stage.addEventListener("pointercancel", release);
stage.addEventListener("keydown", (event) => {
  const from = touring ? bp : target;
  const step = event.shiftKey ? 100 : 25;
  let to = null;
  if (event.key === "ArrowRight" || event.key === "ArrowUp") to = Math.round(from / step) * step + step;
  if (event.key === "ArrowLeft" || event.key === "ArrowDown") to = Math.round(from / step) * step - step;
  if (event.key === "Home") to = -RANGE;
  if (event.key === "End") to = RANGE;
  if (event.key === "0" || event.key === "Escape") to = 0;
  if (to === null) return;
  event.preventDefault();
  steer(to);
});
describe();
draw();
`;

const m0 = BASE_MEASURES;
const PAGE_CSS = `
.iso-plate-corner[data-corner="readout"]{white-space:pre;text-align:right;line-height:1.55}
.bd .iso-stage{touch-action:pan-y;cursor:ew-resize;outline:none}
.bd .iso-stage:focus-visible{outline:1px solid var(--anatomy-muted);outline-offset:2px}
.bd .iso-plate{padding-bottom:70px}
@media (max-width:560px){.bd .iso-plate{padding-bottom:84px}.bd .iso-plate-corner[data-corner="hint"]{bottom:40px}}
`;
const body = `<style>${PAGE_CSS}</style><div class="bd">${k.plateHtml({
  fig: "Fig 1",
  title: "Duration and convexity",
  hint: "Drag or ← → to move the yield",
  readout: "y 4.00% · Δy 0 bp · price 100.00\ndur. est. 100.00 · cvx 0.00 · resid 0.00",
  keys: [
    { mark: "lit", label: "Cam: the true price P(y)" },
    { mark: "raised", label: `Ruler: the duration line, slope −Dmod·P = −${(m0.modified * m0.price / 100).toFixed(2)} per 1% at 4%` },
    { mark: "raised", label: `Dial: price minus duration estimate, one turn = ${PER_TURN.toFixed(2)} points` },
  ],
  caption:
    `Example bond: face 100, 10 years, 4% annual coupon, at a 4% yield (price 100.00, Macaulay duration ${m0.macaulay.toFixed(2)}, modified duration ${m0.modified.toFixed(2)}, convexity ${m0.convexity.toFixed(2)}). ` +
    `Duration is the slope: the price curve's slope at the base point is −Dmod·P, so the straight ruler is the first-order estimate ΔP ≈ −Dmod·P·Δy; convexity is the curvature, and its second-order term ½·C·P·Δy² accounts for nearly all of the gap between cam and ruler that the dial reads (resid is what is left). ` +
    `An option-free bond's price curve is convex, so the cam lies above the ruler on both sides: the holder gains more than duration predicts when yields fall and loses less when they rise. ` +
    `The cam's bend is drawn at ${EXAG}× its true curvature so the gap shows; the dial and readout use true values.`,
  body: `<div class="iso-stage" tabindex="0" role="slider" aria-label="Yield: arrow keys move it in steps of 25 basis points, Shift for 100, Home and End for the ends, 0 for the base yield" aria-valuemin="${-RANGE}" aria-valuemax="${RANGE}" aria-valuenow="0">${svg}</div>`,
})}</div>`;

const name = theme === "light" ? "bond-duration-light.html" : "bond-duration.html";
writeFileSync(join(HERE, name), k.pageHtml({ title: "Duration and convexity of a bond", theme, body, script: kitScript() + live }));
console.log("wrote", name, "· D_mac", m0.macaulay.toFixed(4), "· D_mod", m0.modified.toFixed(4), "· C", m0.convexity.toFixed(4), "· bond", JSON.stringify(BOND));
