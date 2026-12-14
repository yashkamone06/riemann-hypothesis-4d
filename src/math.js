// Math core: zeta(s) by Euler–Maclaurin (+ functional equation for Re s < 0), log Gamma,
// the completed function normalised as xi~(s) = zeta(s) g(s) / |g(1/2+it)|, the smoothed prime sum G(y),
// its explicit-formula waves, and point counts on y^2 = x^3 + Ax + B over F_p.
const RHM = (() => {
  const EG = 0.5772156649015329, LN2 = Math.LN2, PI = Math.PI;
  const LNPI = Math.log(PI), LN2PI = Math.log(2 * PI);
  const NE = 48;
  const BC = [0, 1 / 12, -1 / 720, 1 / 30240, -1 / 1209600, 1 / 47900160, -691 / 1307674368000,
    1 / 74724249600, -3617 / 10670622842880000, 43867 / 5109094217170944000,
    -174611 / 802857662698291200000];
  const LNN = new Float64Array(NE + 1);
  for (let n = 1; n <= NE; n++) LNN[n] = Math.log(n);

  // zeta(a+ib) given P[n] = n^-a, C[n] = cos(t ln n), S[n] = sin(t ln n), where b = sg*t
  function em(P, C, S, sg, a, b, o) {
    let re = 0, im = 0;
    for (let n = 1; n < NE; n++) { const p = P[n]; re += p * C[n]; im -= p * sg * S[n]; }
    const pN = P[NE], nr = pN * C[NE], ni = -pN * sg * S[NE];
    const dr = a - 1, d = dr * dr + b * b, ir = dr / d, ii = -b / d;
    re += NE * (nr * ir - ni * ii) + 0.5 * nr;
    im += NE * (nr * ii + ni * ir) + 0.5 * ni;
    let pr = a / NE, pi = b / NE;
    const q = 1 / (NE * NE);
    for (let k = 1; k <= 10; k++) {
      if (k > 1) {
        const f1 = a + 2 * k - 3, f2 = a + 2 * k - 2;
        const qr = (f1 * f2 - b * b) * q, qi = b * (f1 + f2) * q;
        const tr = pr * qr - pi * qi; pi = pr * qi + pi * qr; pr = tr;
      }
      const c = BC[k];
      re += c * (pr * nr - pi * ni); im += c * (pr * ni + pi * nr);
    }
    o[0] = re; o[1] = im;
  }

  // ln sin(x+iy), stable for large |y|
  function lsin(x, y, o) {
    const ng = y < 0; if (ng) y = -y;
    const e = Math.exp(-2 * y), wr = 1 - e * Math.cos(2 * x), wi = -e * Math.sin(2 * x);
    o[0] = -LN2 + y + 0.5 * Math.log(wr * wr + wi * wi);
    const im = PI / 2 - x + Math.atan2(wi, wr);
    o[1] = ng ? -im : im;
  }

  const RS = [0, 0], RG = [0, 0];
  // ln Gamma(z) (any branch; used only through exp or its real part)
  function lgam(zr, zi, o) {
    if (zr < 0.5) {
      lsin(PI * zr, PI * zi, RS); const a = RS[0], b = RS[1];
      lgam(1 - zr, -zi, RG);
      o[0] = LNPI - a - RG[0]; o[1] = -b - RG[1];
      return;
    }
    let sr = 0, si = 0;
    for (let j = 0; j < 7; j++) { const xr = zr + j; sr += 0.5 * Math.log(xr * xr + zi * zi); si += Math.atan2(zi, xr); }
    const wr = zr + 7, wi = zi, m2 = wr * wr + wi * wi;
    const lr = 0.5 * Math.log(m2), li = Math.atan2(wi, wr);
    let r = (wr - 0.5) * lr - wi * li - wr + 0.5 * LN2PI;
    let i = (wr - 0.5) * li + wi * lr - wi;
    const ur = wr / m2, ui = -wi / m2, u2r = ur * ur - ui * ui, u2i = 2 * ur * ui;
    let Sr = -1 / 1680, Si = 0, t;
    t = 1 / 1260 + Sr * u2r - Si * u2i; Si = Sr * u2i + Si * u2r; Sr = t;
    t = -1 / 360 + Sr * u2r - Si * u2i; Si = Sr * u2i + Si * u2r; Sr = t;
    t = 1 / 12 + Sr * u2r - Si * u2i; Si = Sr * u2i + Si * u2r; Sr = t;
    r += Sr * ur - Si * ui; i += Sr * ui + Si * ur;
    o[0] = r - sr; o[1] = i - si;
  }

  const T3 = [0, 0], T4 = [0, 0], T5 = [0, 0];
  // ln chi(s), chi(s) = 2^s pi^(s-1) sin(pi s/2) Gamma(1-s), so zeta(s) = chi(s) zeta(1-s)
  function logChi(a, b, o) {
    lsin(PI * a / 2, PI * b / 2, T3); lgam(1 - a, -b, T4);
    o[0] = a * LN2 + (a - 1) * LNPI + T3[0] + T4[0];
    o[1] = b * LN2 + b * LNPI + T3[1] + T4[1];
  }
  // ln g(s), g(s) = 1/2 s (s-1) pi^(-s/2) Gamma(s/2), so xi(s) = g(s) zeta(s)
  function logG(a, b, o) {
    lgam(a / 2, b / 2, T5);
    o[0] = -LN2 + 0.5 * Math.log(a * a + b * b) + 0.5 * Math.log((a - 1) * (a - 1) + b * b) - (a / 2) * LNPI + T5[0];
    o[1] = Math.atan2(b, a) + Math.atan2(b, a - 1) - (b / 2) * LNPI + T5[1];
  }

  const Pt = new Float64Array(NE + 1), Ct = new Float64Array(NE + 1), St = new Float64Array(NE + 1);
  const Z1 = [0, 0], LC = [0, 0], LA = [0, 0], LB = [0, 0];
  function zeta(a, b, o) {
    const ar = a < 0 ? 1 - a : a;
    for (let n = 1; n <= NE; n++) {
      Pt[n] = Math.exp(-ar * LNN[n]); const th = b * LNN[n]; Ct[n] = Math.cos(th); St[n] = Math.sin(th);
    }
    if (a >= 0) { em(Pt, Ct, St, 1, a, b, o); return; }
    em(Pt, Ct, St, -1, 1 - a, -b, Z1);
    logChi(a, b, LC);
    const m = Math.exp(LC[0]), c = m * Math.cos(LC[1]), s = m * Math.sin(LC[1]);
    o[0] = c * Z1[0] - s * Z1[1]; o[1] = c * Z1[1] + s * Z1[0];
  }
  // xi~(s) = zeta(s) g(s) / |g(1/2+it)|  (real on the critical line, symmetric about it)
  const Z2 = [0, 0];
  function xiN(a, b, o) {
    zeta(a, b, Z2);
    logG(a, b, LA); logG(0.5, b, LB);
    const m = Math.exp(LA[0] - LB[0]), c = m * Math.cos(LA[1]), s = m * Math.sin(LA[1]);
    o[0] = c * Z2[0] - s * Z2[1]; o[1] = c * Z2[1] + s * Z2[0];
  }

  // ---- the surface grid: columns in sigma (dense across the strip), rows in t ----
  function sigmaOf(c) {
    if (c <= 96) return -2.75 + c * (2 / 96);
    if (c <= 352) return -0.75 + (c - 96) * 0.009765625;
    return 1.75 + (c - 352) * (1.75 / 96);
  }
  function makeGrid(C, R, t0, dt) {
    const sig = new Float64Array(C), pw = [];
    for (let c = 0; c < C; c++) {
      const a = sigmaOf(c); sig[c] = a;
      const ar = a < 0 ? 1 - a : a, P = new Float64Array(NE + 1);
      for (let n = 1; n <= NE; n++) P[n] = Math.exp(-ar * LNN[n]);
      pw.push(P);
    }
    return { C, R, t0, dt, sig, pw, F: new Float32Array(C * R * 4), done: 0 };
  }
  const Cr = new Float64Array(NE + 1), Sr = new Float64Array(NE + 1), Z = [0, 0], LG = [0, 0], LH = [0, 0], LX = [0, 0];
  function gridRows(G, r0, r1) {
    const { C, sig, pw, F, t0, dt } = G;
    for (let r = r0; r < r1; r++) {
      const t = t0 + (r + 0.5) * dt;
      for (let n = 1; n <= NE; n++) { const th = t * LNN[n]; Cr[n] = Math.cos(th); Sr[n] = Math.sin(th); }
      logG(0.5, t, LH); const nrm = LH[0];
      for (let c = 0; c < C; c++) {
        const a = sig[c];
        let zr, zi, xr, xi;
        if (a >= 0) {
          em(pw[c], Cr, Sr, 1, a, t, Z); zr = Z[0]; zi = Z[1];
          logG(a, t, LG);
          const m = Math.exp(LG[0] - nrm), cr = m * Math.cos(LG[1]), ci = m * Math.sin(LG[1]);
          xr = zr * cr - zi * ci; xi = zr * ci + zi * cr;
        } else {
          em(pw[c], Cr, Sr, -1, 1 - a, -t, Z);
          logChi(a, t, LX);
          let m = Math.exp(LX[0]), cr = m * Math.cos(LX[1]), ci = m * Math.sin(LX[1]);
          zr = cr * Z[0] - ci * Z[1]; zi = cr * Z[1] + ci * Z[0];
          logG(a, t, LG);
          const lr = LX[0] + LG[0] - nrm, li = LX[1] + LG[1];
          m = Math.exp(lr); cr = m * Math.cos(li); ci = m * Math.sin(li);
          xr = cr * Z[0] - ci * Z[1]; xi = cr * Z[1] + ci * Z[0];
        }
        const k = (r * C + c) * 4;
        F[k] = zr; F[k + 1] = zi; F[k + 2] = xr; F[k + 3] = xi;
      }
    }
    G.done = r1;
  }

  // ---- G(y) = sum_{n<=y} Lambda(n)(y/n - 1) - y(log y - 1 - gamma); returns (G(y) - log 2pi)/sqrt(y) ----
  function primeBand(N, ys) {
    const comp = new Uint8Array(N + 1);
    for (let i = 2; i * i <= N; i++) if (!comp[i]) for (let j = i * i; j <= N; j += i) comp[j] = 1;
    const pp = [];
    for (let p = 2; p * p <= N; p++) if (!comp[p]) { const l = Math.log(p); for (let q = p * p; q <= N; q *= p) pp.push([q, l]); }
    pp.sort((x, y) => x[0] - y[0]);
    const out = new Float64Array(ys.length);
    let S1 = 0, psi = 0, j = 0, k = 0, primes = 0;
    for (let n = 2; j < ys.length; n++) {
      while (j < ys.length && ys[j] < n) {
        const y = ys[j];
        out[j] = (y * S1 - psi - y * (Math.log(y) - 1 - EG) - LN2PI) / Math.sqrt(y);
        j++;
      }
      if (n > N) break;
      let L = 0;
      if (!comp[n]) { L = Math.log(n); primes++; }
      else if (k < pp.length && pp[k][0] === n) { L = pp[k][1]; k++; }
      if (L) { S1 += L / n; psi += L; }
    }
    return { v: out, primes };
  }

  // explicit formula, normalised: (G(y) - log 2pi)/sqrt(y) ~ sum over zeros of wave(y)
  function waves(ys, zs, K, skip) {
    const W = new Float64Array(K);
    for (let k = 0; k < K; k++) W[k] = 2 / (0.25 + zs[k] * zs[k]);
    const out = new Float64Array(ys.length);
    for (let j = 0; j < ys.length; j++) {
      const L = Math.log(ys[j]); let s = 0;
      for (let k = skip; k < K; k++) s += W[k] * Math.cos(zs[k] * L);
      out[j] = s;
    }
    return out;
  }
  // a conjugate pair of zeros at beta +/- i g, contribution to (G - log 2pi)/sqrt(y); L = ln y
  function pair(L, beta, g) {
    const amp = Math.exp((beta - 0.5) * L);
    const dr = beta * (beta - 1) - g * g, di = g * (2 * beta - 1), d2 = dr * dr + di * di;
    return -2 * amp * (Math.cos(g * L) * dr + Math.sin(g * L) * di) / d2;
  }

  // ---- a_p / (2 sqrt p) for y^2 = x^3 + A x + B, primes 5..P not dividing the discriminant ----
  function hasse(P, A, B) {
    const comp = new Uint8Array(P + 1), ps = [], vs = [];
    const disc = 4 * A * A * A + 27 * B * B;
    for (let i = 2; i <= P; i++) {
      if (comp[i]) continue;
      for (let j = i * i; j <= P; j += i) comp[j] = 1;
      if (i < 5 || disc % i === 0) continue;
      const p = i, qr = new Int8Array(p).fill(-1); qr[0] = 0;
      for (let x = 1; x < p; x++) qr[(x * x) % p] = 1;
      let s = 0;
      for (let x = 0; x < p; x++) {
        let v = ((x * x) % p) * x % p; v = (v + ((A % p) + p) % p * x + ((B % p) + p) % p) % p;
        s += qr[v];
      }
      ps.push(p); vs.push(-s / (2 * Math.sqrt(p)));
    }
    return { ps, vs };
  }

  function zetaLine(sig, t0, t1, n) {
    const out = new Float64Array(2 * n), o = [0, 0];
    for (let i = 0; i < n; i++) { zeta(sig, t0 + (t1 - t0) * i / (n - 1), o); out[2 * i] = o[0]; out[2 * i + 1] = o[1]; }
    return out;
  }

  return { EG, LN2PI, zeta, xiN, lgam, sigmaOf, makeGrid, gridRows, primeBand, waves, pair, hasse, zetaLine };
})();
if (typeof module !== 'undefined') module.exports = RHM;
