# Riemann hypothesis in 4D

An interactive, GPU-rendered walk through the Riemann zeta function, from its four-dimensional graph to the computer-checked proof of the Riemann hypothesis announced in November 2026.

**Live: [riemann-hypothesis-4d.vercel.app](https://riemann-hypothesis-4d.vercel.app)**

![The zeta landscape: height is |ζ(s)|, colour is the direction of ζ(s), and the white curve is the critical line](preview.jpg)

## What it shows

ζ(s) sends a complex input to a complex output, so its graph lives in four real dimensions. The page computes ζ(s) at 592,680 points in the browser and lets you orbit the result across ten chapters:

| Chapter | What you see |
| --- | --- |
| Four dimensions | Height is \|ζ(s)\|, colour is arg ζ(s) (domain colouring), contour rings are steps in size |
| Fourth axis | Height becomes Re(e^(−iφ) ζ(s)); turning φ moves the whole graph except the zeros |
| Zeros | The curve ζ(σ + it) passes through 0 only on σ = ½ (live inset with a σ slider) |
| Mirror | Morph from ζ(s) to the completed ξ(s), exactly symmetric about Re s = ½ |
| Primes | G(y) from a live sieve of every integer up to 10⁷, against the explicit formula built from 1,000 zeros |
| Escape | Drag the first zero off the line and watch its wave break a y^θ ceiling |
| The proof | The architecture of the announced proof: one ceiling, a localized Landau theorem, then the functional equation |
| Stepanov | The finite-field analogue (Hasse bound for y² = x³ + x + 1) and the Stepanov idea the proof transplants |
| Checked | The Lean verification, with links to the sources |

The "UHD still" button renders the current view at 3840 pixels wide.

## How it is computed

- **ζ(s):** Euler–Maclaurin summation (N = 48, ten Bernoulli terms) for Re s ≥ 0 and the functional equation for Re s < 0, with a complex log-Gamma (Stirling plus reflection). ξ(s) is normalised by |g(½ + it)| so it stays readable at height 60.
- **Rendering:** WebGL 2. The values live in an RGBA32F texture; the mesh is built from `gl_VertexID` with no vertex buffers, and the shaders do the heights, normals, domain colouring, iso-modulus contours and the nodal lines of the fourth-axis view.
- **Primes:** a sieve of Eratosthenes up to 10,000,000 (664,579 primes), giving G(y) = Σ Λ(n)(y/n − 1) − y(log y − 1 − γ).
- **Zeros:** the first 1,000 non-trivial zeros, computed with mpmath.
- **Accuracy:** checked against mpmath reference values. The relative error is about 6×10⁻¹² for ζ and 2×10⁻¹¹ for ξ, and the 1,000-zero explicit formula matches the sieved prime sum to 10⁻⁴.

## Run it locally

It is one static page with no dependencies: open `index.html`, or serve the folder with `python3 -m http.server`.

```bash
python3 scripts/build.py          # rebuild index.html from src/ and data/
node scripts/test_math.cjs        # test the maths core against the reference values
pip install mpmath && python3 scripts/gen_ref.py   # regenerate data/zeros.json and data/refs.json
```

## About the proof

On 20 November 2026 Levent Alpöge posted a short note and a Lean formalisation of a proof of the Riemann hypothesis, and of the generalized hypothesis for Dirichlet L-functions. On 21 November the Lean FRO and the Mathlib Initiative certified that the formal statement and proof are correct. As of December 2026 the proof is machine-checked but not yet refereed, and a human-readable account is still being written. The chapter on the proof follows community guides to its architecture. The particle swarm in the last chapter is an illustration.

- [Lean FRO and Mathlib Initiative: Lean verification of the Riemann Hypothesis](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/)
- [A guide to the architecture of the proof](https://nasqret.github.io/riemann-rev/guide/proof-guide.pdf)
- [IEEE Spectrum on the proof and its reception](https://spectrum.ieee.org/riemann-ai-proof)
- [Platt and Trudgian: the Riemann hypothesis is true up to 3·10¹²](https://arxiv.org/abs/2004.09765)
