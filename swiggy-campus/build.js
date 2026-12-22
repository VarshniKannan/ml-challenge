// Packs the app into one HTML file that opens anywhere: node build.js
const fs = require('fs'), path = require('path');
const read = p => fs.readFileSync(path.join(__dirname, p), 'utf8');
const b64 = p => fs.readFileSync(path.join(__dirname, p)).toString('base64');
const css = read('src/style.css').replace(/url\(\.\.\/(assets\/fonts\/[^)]+)\)/g, (_, p) => `url(data:font/woff2;base64,${b64(p)})`);
const js = ['data', 'mcp', 'app'].map(f => read(`src/${f}.js`)).join('\n');
const used = fs.readdirSync(path.join(__dirname, 'assets/img')).map(f => f.replace('.webp', '')).filter(n => js.includes(`'${n}'`));
const imgs = Object.fromEntries(used.map(n => [n, `data:image/webp;base64,${b64(`assets/img/${n}.webp`)}`]));
const html = read('index.html')
  .replace('<link rel="stylesheet" href="src/style.css">', () => `<style>\n${css}</style>`)
  .replace(/<script src="src\/data.js">[\s\S]*<\/script>/, () => `<script>\nwindow.IMG=${JSON.stringify(imgs)};\n${js}</script>`);
fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'dist/swiggy-campus.html'), html);
console.log(`dist/swiggy-campus.html ${(html.length / 1024).toFixed(0)} KB, ${used.length} images`);
