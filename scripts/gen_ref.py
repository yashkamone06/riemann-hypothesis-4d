import mpmath, json, random, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data')
mpmath.mp.dps = 25
zs = [float(mpmath.zetazero(n).imag) for n in range(1, 1001)]
json.dump(zs, open(os.path.join(D, 'zeros.json'), 'w'))
random.seed(7)
pts = [(0.5,14.134725), (0.3,20.1), (0.7,33.3), (2.0,5.0), (3.4,61.0), (0.0,0.5), (-0.3,10.0),
       (-2.0,0.05), (-4.4,61.9), (-1.0,30.0), (1.0,0.025), (0.999,0.03), (-2.0,0.025), (1.5,-3.9),
       (0.5,60.0), (-0.01,0.02), (-3.9,-3.0), (0.25,-2.0), (-0.75,45.0), (1.75,12.0)]
pts += [(random.uniform(-4.5,3.5), random.uniform(-4,62)) for _ in range(60)]
def g(s): return 0.5*s*(s-1)*mpmath.pi**(-s/2)*mpmath.gamma(s/2)
refs = []
for a, b in pts:
    s = mpmath.mpc(a, b)
    z = mpmath.zeta(s)
    xi = z*g(s)/abs(g(mpmath.mpc(0.5, b)))
    refs.append([a, b, float(z.real), float(z.imag), float(xi.real), float(xi.imag)])
json.dump(refs, open(os.path.join(D, 'refs.json'), 'w'))
print('done', zs[:3], zs[-1])
