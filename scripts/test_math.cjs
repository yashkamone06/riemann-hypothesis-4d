const path = require('path');
const R = require(path.join(__dirname, '../src/math.js'));
const refs = require(path.join(__dirname, '../data/refs.json'));
let worstZ = 0, worstX = 0, wz = null, wx = null;
const o = [0, 0];
for (const [a, b, zr, zi, xr, xi] of refs) {
  R.zeta(a, b, o);
  const ez = Math.hypot(o[0] - zr, o[1] - zi) / Math.max(1e-3, Math.hypot(zr, zi));
  if (ez > worstZ) { worstZ = ez; wz = [a, b, o.slice(), [zr, zi]]; }
  R.xiN(a, b, o);
  const ex = Math.hypot(o[0] - xr, o[1] - xi) / Math.max(1e-3, Math.hypot(xr, xi));
  if (ex > worstX) { worstX = ex; wx = [a, b, o.slice(), [xr, xi]]; }
}
console.log('zeta worst rel err', worstZ.toExponential(2), JSON.stringify(wz));
console.log('xi   worst rel err', worstX.toExponential(2), JSON.stringify(wx));
// grid path must agree with the point path
const G = R.makeGrid(449, 1320, -4, 66 / 1320);
let t0 = Date.now(); R.gridRows(G, 0, 1320); const ms = Date.now() - t0;
let worstG = 0;
for (let k = 0; k < 4000; k++) {
  const r = (k * 7919) % 1320, c = (k * 104729) % 449, a = G.sig[c], b = -4 + (r + 0.5) * 66 / 1320;
  R.zeta(a, b, o); const i = (r * 449 + c) * 4;
  worstG = Math.max(worstG, Math.hypot(G.F[i] - o[0], G.F[i + 1] - o[1]) / Math.max(1e-3, Math.hypot(o[0], o[1])));
}
let bad = 0; for (let i = 0; i < G.F.length; i++) if (!isFinite(G.F[i])) bad++;
console.log('grid', ms, 'ms for', 449 * 1320, 'points; grid vs point worst', worstG.toExponential(2), 'non-finite', bad);
console.log('sigma at col 224 =', R.sigmaOf(224));
// zeros on the line: |zeta(1/2 + i gamma)| should be ~0
const zs = require(path.join(__dirname, '../data/zeros.json')); let mz = 0;
for (let k = 0; k < 14; k++) { R.zeta(0.5, zs[k], o); mz = Math.max(mz, Math.hypot(o[0], o[1])); }
console.log('max |zeta(rho_k)| k<14', mz.toExponential(2));
// prime band
t0 = Date.now();
const ys = []; for (let i = 0; i < 2400; i++) ys.push(Math.pow(10, 1 + 6 * i / 2399));
const pb = R.primeBand(1e7, ys); let mx = 0; for (const v of pb.v) mx = Math.max(mx, Math.abs(v));
console.log('primeBand', Date.now() - t0, 'ms, primes', pb.primes, 'max |G-log2pi|/sqrt y', mx.toFixed(5));
// explicit formula with 1000 zeros vs data
const wv = R.waves(ys, zs, 1000, 0); let md = 0; for (let i = 0; i < ys.length; i++) if (ys[i] > 100) md = Math.max(md, Math.abs(wv[i] - pb.v[i]));
console.log('max |data - 1000-zero model| for y>100:', md.toFixed(5));
console.log('pair at beta=1/2 equals single wave:', R.pair(5, 0.5, zs[0]).toFixed(8), (2 * Math.cos(zs[0] * 5) / (0.25 + zs[0] ** 2)).toFixed(8));
// Hasse
const H = R.hasse(4000, 1, 1); console.log('hasse primes', H.ps.length, 'max |a_p/2sqrt p|', Math.max(...H.vs.map(Math.abs)).toFixed(4));
// brute-force check of point counts for small p
function brute(p) { let c = 1; for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if ((y * y - (x * x * x + x + 1)) % p === 0) c++; return c; }
for (const [i, p] of H.ps.entries()) { if (p > 200) break; const ap = Math.round(H.vs[i] * 2 * Math.sqrt(p)); if (p + 1 - ap !== brute(p)) console.log('MISMATCH', p); }
console.log('brute-force point counts checked up to 200');
// grid xi vs point xi
{ let w = 0; const o2 = [0, 0];
  for (let k = 0; k < 4000; k++) { const r = (k * 7919) % 1320, c = (k * 104729) % 449, a = G.sig[c], b = -4 + (r + 0.5) * 66 / 1320;
    R.xiN(a, b, o2); const i = (r * 449 + c) * 4;
    w = Math.max(w, Math.hypot(G.F[i + 2] - o2[0], G.F[i + 3] - o2[1]) / Math.max(1e-3, Math.hypot(o2[0], o2[1]))); }
  console.log('grid xi vs point xi worst', w.toExponential(2));
  // symmetry of |xi~| about sigma = 1/2 on the grid: compare columns 224-j and 224+j
  let sw = 0; for (let r = 100; r < 1320; r += 37) for (let j = 1; j < 120; j += 7) { const t = -4 + (r + 0.5) * 66 / 1320;
    R.xiN(0.5 - j * 0.009765625, t, o2); const m1 = Math.hypot(o2[0], o2[1]); R.xiN(0.5 + j * 0.009765625, t, o2); const m2 = Math.hypot(o2[0], o2[1]);
    sw = Math.max(sw, Math.abs(m1 - m2) / Math.max(1e-3, m1)); }
  console.log('|xi~| mirror symmetry worst rel diff', sw.toExponential(2)); }
