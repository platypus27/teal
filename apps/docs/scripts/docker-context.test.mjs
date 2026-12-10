// The docs image must build the same from any checkout. Host build output
// (nested node_modules, dist, coverage, test results) must never enter the
// Docker build context, and nothing tracked may look like a live credential.

import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../../..')
const ignoreLines = readFileSync(join(ROOT, '.dockerignore'), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))

// A bare name only matches at the context root; "**/name" matches at any depth.
const NESTED_BUILD_OUTPUT = ['node_modules', 'dist', 'coverage', 'test-results', 'playwright-report']

for (const name of NESTED_BUILD_OUTPUT) {
  test(`.dockerignore excludes ${name} at any depth`, () => {
    assert.ok(ignoreLines.includes(`**/${name}`), `.dockerignore must contain "**/${name}"`)
  })
}

test('Dockerfile installs dependencies inside the image, never from the host', () => {
  const dockerfile = readFileSync(join(ROOT, 'apps/docs/Dockerfile'), 'utf8')
  const copies = dockerfile.split('\n').filter((l) => /^COPY\s/.test(l) && !l.includes('--from='))
  for (const line of copies) {
    assert.doesNotMatch(line, /node_modules/, `COPY must not take host node_modules: ${line}`)
  }
})

// Well-known credential shapes. Docs examples must use obviously fake values
// that match none of these, so scanners (trivy, push protection) stay quiet.
const SECRET_SHAPES = [
  ['Stripe key', /\b[sr]k_(live|test)_[0-9A-Za-z]{10,}/],
  ['Stripe publishable key', /\bpk_(live|test)_[0-9A-Za-z]{10,}/],
  ['GitHub token', /\bgh[pousr]_[0-9A-Za-z]{20,}/],
  ['GitHub fine-grained token', /\bgithub_pat_[0-9A-Za-z_]{20,}/],
  ['AWS access key id', /\b(AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['Slack token', /\bxox[abposr]-[0-9A-Za-z-]{10,}/],
  ['Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
]

test('no tracked file contains a secret-shaped string', () => {
  const files = execFileSync('git', ['ls-files', '-z'], { cwd: ROOT, encoding: 'utf8' })
    .split('\0')
    .filter((f) => f && !f.endsWith('package-lock.json') && !/\.(png|jpe?g|webp|woff2?|ico)$/.test(f))
  const hits = []
  for (const file of files) {
    const text = readFileSync(join(ROOT, file), 'utf8')
    for (const [label, re] of SECRET_SHAPES) {
      if (re.test(text)) hits.push(`${file}: ${label}`)
    }
  }
  assert.deepEqual(hits, [])
})

// The runtime stage carries fixed system packages that the digest-pinned base
// does not yet include. Each pin is exact, so a version that disappears from
// the mirror fails the build instead of silently falling back, and nothing
// else in the image is upgraded.
test('runtime stage pins only the fixed busybox packages, at exact versions', () => {
  const dockerfile = readFileSync(join(ROOT, 'apps/docs/Dockerfile'), 'utf8')
  const serve = dockerfile.slice(dockerfile.indexOf('AS serve'))
  assert.doesNotMatch(serve, /apk\s+(upgrade|update)\b/, 'no blanket upgrade')
  const add = serve.match(/apk add\b[^\n]*(\\\n[^\n]*)*/)
  assert.ok(add, 'the serve stage runs apk add')
  const packages = add[0].replace(/\\\n/g, ' ').split(/\s+/).filter((t) => /^[a-z_-]+=/.test(t))
  assert.deepEqual(
    packages.sort(),
    ['busybox-binsh=1.37.0-r32', 'busybox=1.37.0-r32', 'ssl_client=1.37.0-r32'],
  )
  assert.match(add[0], /--no-cache/)
})
