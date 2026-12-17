// node test/vector-cache.cjs [--check] [public-folder]
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const game = path.resolve(__dirname, '../vector-tide')
const table = /^\/\/ BEGIN GENERATED ASSETS\n[\s\S]*?^\/\/ END GENERATED ASSETS$/gm
const assets = /\.(?:html?|m?js|css|json|webmanifest|svg|ico|png|jpe?g|gif|webp|avif|woff2?|ttf|otf|mp3|aac|ogg|wav|flac|m4a|mp4|webm|glb|gltf|bin|wasm|txt|md)$/i
const ignored = /^(?:\.|node_modules$|__tests__$|evidence$)|(?:^|[-_.])(?:tests?|spec)(?:[-_.]|$)/i

// Unlisted assets load directly from the server during one explicit visit.
// They must never join either shared offline cache, even after a preview.
const onDemand = new Set([
  'moon-visit.mjs', 'route-moon.mjs', 'world-moon.mjs', 'moon-forms.mjs',
  'moon-gardens.mjs', 'moon-court.mjs', 'moon-post.mjs', 'music/moon.mp3',
])

function scan(dir, base = '') {
  const files = []
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ignored.test(item.name)) continue
    const file = base + item.name
    if (onDemand.has(file)) continue
    if (item.isDirectory()) files.push(...scan(path.join(dir, item.name), file + '/'))
    if (item.isFile() && file !== 'sw.js' && assets.test(file)) files.push(file)
  }
  return files
}

function generate(root = game, check = false) {
  const sw = path.join(root, 'sw.js')
  const source = fs.readFileSync(sw, 'utf8').replace(/\r\n/g, '\n')
  if (source.match(table)?.length !== 1) throw new Error('Expected one asset table in sw.js')
  const files = scan(root).sort()
  for (const file of ['index.html', 'manifest.webmanifest', 'install.mjs']) {
    if (!files.includes(file)) throw new Error('Missing ' + file)
  }
  const app = [], music = []
  const hash = input => createHash('sha256').update(input).digest('hex')
  let bytes = 0
  for (const file of files) {
    const data = fs.readFileSync(path.join(root, file))
    const group = /\.mp3$/i.test(file) ? music : app
    const url = file.split('/').map(encodeURIComponent).join('/')
    group.push([url, hash(data)])
    bytes += data.length
  }
  const section = (key, entries, code = '') => {
    const version = hash(JSON.stringify([code, entries])).slice(0, 24)
    const urls = JSON.stringify(entries.map(([url]) => url), null, 2)
    return "const " + key + "Version = '" + version + "'\nconst " + key + 'Files = ' + urls
  }
  const generated = [
    '// BEGIN GENERATED ASSETS',
    section('app', app, source.replace(table, '')),
    section('music', music),
    'const musicHashes = ' + JSON.stringify(Object.fromEntries(music), null, 2),
    '// END GENERATED ASSETS',
  ].join('\n')
  const result = source.replace(table, () => generated)
  const changed = result !== source
  if (check && changed) throw new Error('Stale service worker asset list or hashes. Run node test/vector-cache.cjs.')
  if (changed) fs.writeFileSync(sw, result)
  return { changed, app: app.length, music: music.length, bytes }
}

if (require.main === module) {
  const args = process.argv.slice(2)
  const other = args.filter(arg => arg !== '--check')
  if (other.length > 1 || other[0]?.startsWith('-')) throw new Error('Usage: node test/vector-cache.cjs [--check] [public-folder]')
  console.log(generate(other[0] ? path.resolve(other[0]) : game, args.includes('--check')))
}
module.exports = { generate }
