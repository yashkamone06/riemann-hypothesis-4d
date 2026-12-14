// Minify the page's inline scripts. Reads a JSON array of sources on stdin, writes a JSON array of minified sources.
const { minify } = require('terser');
let input = '';
process.stdin.on('data', d => { input += d; }).on('end', async () => {
  const out = [];
  for (const src of JSON.parse(input)) out.push((await minify(src, { compress: { passes: 2 }, mangle: true, format: { comments: false } })).code);
  process.stdout.write(JSON.stringify(out));
});
