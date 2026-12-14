"""Build index.html from src/ and data/, minify its inline scripts, and write vercel.json with a
Content-Security-Policy that allows exactly those scripts (by SHA-256 hash) and nothing else."""
import base64, hashlib, json, os, pathlib, re, subprocess

root = pathlib.Path(__file__).resolve().parent.parent
page = (root / 'src/page.html').read_text()
math = (root / 'src/math.js').read_text()
zeros = json.loads((root / 'data/zeros.json').read_text())
og_file = root / 'data/og-image.txt'
og = og_file.read_text().strip() if og_file.exists() else ''
page = page.replace('/*@MATH@*/', math).replace('/*@ZEROS@*/', 'window.RH_ZEROS=[' + ','.join(f'{v:.9f}' for v in zeros) + '];')
page = page.replace('<!--OGIMAGE-->', f'<meta property="og:image" content="{og}">\n<meta name="twitter:card" content="summary_large_image">' if og else '')

JS = re.compile(r'<script(?![^>]*type=)[^>]*>([\s\S]*?)</script>')
try:  # minify with terser (npm i -g terser); the page still works unminified if it is missing
    env = dict(os.environ, NODE_PATH=subprocess.check_output(['npm', 'root', '-g'], text=True).strip())
    found = list(JS.finditer(page))
    res = subprocess.run(['node', str(root / 'scripts/minify.cjs')], input=json.dumps([m.group(1) for m in found]),
                         capture_output=True, text=True, env=env, check=True)
    for m, code in reversed(list(zip(found, json.loads(res.stdout)))):
        page = page[:m.start(1)] + code + page[m.end(1):]
except Exception as e:
    print('minify skipped:', e)

hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(m.group(1).encode()).digest()).decode() + "'" for m in JS.finditer(page)]
csp = '; '.join([
    "default-src 'none'", "script-src 'unsafe-inline' " + ' '.join(hashes),  # 'unsafe-inline' is ignored by browsers that support hashes
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", 'font-src https://fonts.gstatic.com',
    "img-src 'self' data: blob:", "connect-src 'self'", 'worker-src blob:', 'child-src blob:', "manifest-src 'self'",
    "base-uri 'none'", "form-action 'none'", "frame-ancestors 'none'", 'upgrade-insecure-requests'])
headers = [
    {'key': 'Content-Security-Policy', 'value': csp},
    {'key': 'X-Content-Type-Options', 'value': 'nosniff'},
    {'key': 'Referrer-Policy', 'value': 'strict-origin-when-cross-origin'},
    {'key': 'Permissions-Policy', 'value': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), gyroscope=(), accelerometer=()'},
    {'key': 'Cross-Origin-Opener-Policy', 'value': 'same-origin'},
    {'key': 'X-Frame-Options', 'value': 'DENY'},
    {'key': 'Strict-Transport-Security', 'value': 'max-age=63072000; includeSubDomains; preload'},
]
vercel = {'cleanUrls': True, 'headers': [
    {'source': '/(.*)', 'headers': headers},
    {'source': '/(preview.jpg|apple-touch-icon.png)', 'headers': [{'key': 'Cache-Control', 'value': 'public, max-age=604800, immutable'}]},
]}
(root / 'vercel.json').write_text(json.dumps(vercel, indent=2) + '\n')
(root / 'index.html').write_text(page)
print(f'wrote index.html ({len(page):,} bytes, {len(hashes)} inline scripts pinned in the CSP) and vercel.json')
