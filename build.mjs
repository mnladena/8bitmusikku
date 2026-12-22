import { build } from 'esbuild'
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const read = (file) => readFileSync(file, 'utf8').replaceAll('\r\n', '\n')
const result = await build({
  entryPoints: ['src/App.jsx'],
  bundle: true,
  write: false,
  minify: true,
  jsx: 'automatic',
  target: 'es2020',
  define: { 'process.env.NODE_ENV': '"production"' },
})
const script = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
const licenses = ['react', 'react-dom', 'scheduler'].map((pkg) =>
  read('node_modules/' + pkg + '/LICENSE'),
)
const html =
  read('src/template.html')
    .replace('/*CSS*/', () => read('src/studio.css'))
    .replace('/*JS*/', () => script) +
  '\n<!--' +
  [...new Set(licenses)].join('\n') +
  '-->'
for (const path of ['index.html', '8bitmusikku.html']) writeFileSync(path, html)
const sw = read('src/sw.template.js')
const hash = createHash('sha256').update(html).update(sw)
const assets = [
  'manifest.webmanifest',
  'icon-180.png',
  'icon-192.png',
  'icon-512.png',
]
for (const f of assets) hash.update(readFileSync(f))
writeFileSync('sw.js', sw.replace('VERSION', hash.digest('hex').slice(0, 16)))
// Deploy folder for hosts like Vercel (GitHub Pages serves the repo root).
mkdirSync('public', { recursive: true })
for (const f of ['index.html', '8bitmusikku.html', 'sw.js', ...assets])
  copyFileSync(f, 'public/' + f)
