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

// Alpine replaces package revisions in the live index. Require the reviewed
// minimum for each BusyBox package and preserve the digest-pinned runtime base.
test('runtime stage upgrades only the BusyBox packages and enforces the patched minimum', () => {
  const dockerfile = readFileSync(join(ROOT, 'apps/docs/Dockerfile'), 'utf8')
  const serve = dockerfile.match(/^FROM \S+@sha256:[a-f0-9]{64} AS serve\n[\s\S]*$/m)?.[0]
  assert.ok(serve, 'the serve stage pins its base image by digest')
  assert.doesNotMatch(serve, /apk\s+(upgrade|update)\b/, 'no blanket upgrade')
  const installs = [...serve.replace(/\\\n/g, '').matchAll(/^RUN apk add\b(.*)$/gm)]
  assert.equal(installs.length, 1, 'the serve stage has one package install')
  const [cache, upgrade, ...packages] = installs[0][1].trim().split(/\s+/)
  assert.equal(cache, '--no-cache')
  assert.equal(upgrade, '--upgrade')
  assert.deepEqual(
    packages.sort(),
    ["'busybox-binsh>=1.37.0-r35'", "'busybox>=1.37.0-r35'", "'ssl_client>=1.37.0-r35'"],
  )
})
