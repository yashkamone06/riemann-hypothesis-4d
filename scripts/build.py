"""Inline the maths core and the zero table into src/page.html and write index.html at the repo root."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
page = (root / 'src/page.html').read_text()
math = (root / 'src/math.js').read_text()
zeros = json.loads((root / 'data/zeros.json').read_text())
og = (root / 'data/og-image.txt').read_text().strip() if (root / 'data/og-image.txt').exists() else ''
page = page.replace('/*@MATH@*/', math).replace('/*@ZEROS@*/', 'window.RH_ZEROS=[' + ','.join(f'{v:.9f}' for v in zeros) + '];')
page = page.replace('<!--OGIMAGE-->', f'<meta property="og:image" content="{og}">\n<meta name="twitter:card" content="summary_large_image">' if og else '')
(root / 'index.html').write_text(page)
print('wrote index.html,', len(page), 'bytes')
