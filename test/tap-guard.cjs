// node test/tap-guard.cjs [--check] [page.html ...]
// Inlines ../tap-guard.js into each game page, just before </head>, replacing an older copy.
// Inline, so a page copied to its own site (surge) needs no extra file and no new precache entry.
// Bump the game's service worker cache after changing a page, or players keep the old one.
'use strict'
const fs = require('node:fs')
const path = require('node:path')

const root = path.resolve(__dirname, '..')
const pages = [
  'night-train.html',
  'block-loop-shooter/index.html', 'block-loop-shooter/classic.html',
  'clinkwell/index.html', 'clinkwell/pinball.html',
  'coinworks/index.html',
  'craterwake/index.html',
  'grokstone/index.html',
  'jewel-swap/index.html', 'jewel-swap/v1/index.html', 'jewel-swap/v1/mothlight.html',
  'kitebell/index.html',
  'leadlight/index.html', 'leadlight/garden.html',
  'loose-ends/index.html', 'loose-ends/v1/index.html',
  'nap-patch/index.html', 'nap-patch/v1/index.html',
  'piece-by-pixel/index.html',
  'shiftworks/index.html',
  'squash-merge/index.html',
  'tallywell/index.html',
  'tideline/index.html',
  'tumbleverse/index.html', 'tumbleverse/classic.html',
  'vector-tide/index.html',
  'wickwake-isles/index.html',
]
const block = /<script data-jk-tap-guard>[\s\S]*?<\/script>(?:\r?\n)?/

function snippet() {
  const source = fs.readFileSync(path.join(root, 'tap-guard.js'), 'utf8').replace(/\r\n/g, '\n')
  return '<script data-jk-tap-guard>\n' + source.trimEnd() + '\n</script>\n'
}

function apply(html, code = snippet()) {
  // Keep the page's own line endings, so a current CRLF page stays current.
  const eol = html.includes('\r\n') ? '\r\n' : '\n'
  code = code.replace(/\r?\n/g, eol)
  if (block.test(html)) return html.replace(block, () => code)
  let head = html.search(/<\/head>/i)
  if (head < 0) throw new Error('No </head>')
  const line = html.lastIndexOf('\n', head - 1) + 1
  if (!html.slice(line, head).trim()) head = line
  else code = eol + code
  return html.slice(0, head) + code + html.slice(head)
}

if (require.main === module) {
  const args = process.argv.slice(2)
  const check = args[0] === '--check'
  const files = (check ? args.slice(1) : args)
  const targets = files.length ? files.map(f => path.resolve(f)) : pages.map(p => path.join(root, p))
  const code = snippet()
  const stale = []
  for (const file of targets) {
    const html = fs.readFileSync(file, 'utf8')
    const next = apply(html, code)
    if (next === html) continue
    if (check) stale.push(path.relative(root, file))
    else { fs.writeFileSync(file, next); console.log('updated', path.relative(root, file)) }
  }
  if (stale.length) { console.error('Tap guard out of date in:\n  ' + stale.join('\n  ')); process.exit(1) }
}

module.exports = { pages, snippet, apply, block }
