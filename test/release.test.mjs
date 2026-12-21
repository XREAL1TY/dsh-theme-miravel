import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, extname, join, resolve } from 'node:path'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const read = path => readFileSync(resolve(root, path), 'utf8')
const pkg = JSON.parse(read('package.json'))

test('package metadata is ready for public distribution', () => {
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.private, undefined, 'remove private before publishing')
  assert.equal(pkg.author, 'dsh-theme-miravel contributors')
  assert.equal(pkg.packageManager, 'pnpm@12.8.1')
  assert.match(pkg.engines.node, /^>=24/)
  assert.ok(pkg.files.includes('LICENSE'))
  assert.ok(pkg.files.includes('scripts'), 'published scripts need their build sources')
  assert.ok(pkg.files.includes('test'), 'published package should include its tests')
  assert.ok(!pkg.files.includes('reports'), 'private verification reports are not published')
  assert.equal(pkg.scripts.prepack, 'node scripts/build.mjs')
})

test('GitHub Plugin Manager installation is documented and needs no install-time build', () => {
  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/*.json']) {
    assert.ok(pkg.files.includes(file), `${file} must remain in the installable package`)
  }
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  assert.equal(pkg.dsh.client.platform, 'web')
  assert.equal(pkg.dependencies, undefined, 'DSH supplies the runtime; a Git install must not pull runtime dependencies')
  for (const script of ['prepare', 'install', 'preinstall', 'postinstall']) {
    assert.equal(pkg.scripts[script], undefined, `${script} would run on a Git install and is not needed`)
  }
  assert.ok(existsSync(resolve(root, 'client.js')))
  assert.ok(statSync(resolve(root, 'client.js')).size > 100_000, 'the built browser artifact is committed')
  const readme = read('README.md')
  assert.match(readme, /## Install from GitHub/)
  assert.match(readme, /\*\*Plugins → Add plugin\*\*/)
  assert.match(readme, /https:\/\/github\.com\/<owner>\/dsh-theme-miravel/)
  assert.match(readme, /already installed/)
  assert.doesNotMatch(readme, /add the package directory/)
  assert.doesNotMatch(readme, /git clone <repository-url>/)
})

test('the MIT grant is complete and third-party scope is explicit', () => {
  const license = read('LICENSE')
  assert.match(license, /^MIT License\n/)
  assert.match(license, /Copyright \(c\) 2026 dsh-theme-miravel contributors/)
  assert.match(license, /Permission is hereby granted, free of charge/)
  assert.match(license, /THE SOFTWARE IS PROVIDED "AS IS"/)
  const readme = read('README.md')
  assert.match(readme, /\[MIT License\]\(LICENSE\)/)
  assert.match(readme, /not covered by this project's MIT/)
  const notices = read('THIRD_PARTY_NOTICES.md')
  assert.match(notices, /not covered by this\s+project's MIT licence/)
  assert.match(notices, /no standalone licence file was found/)
})

test('public source files contain no author-local absolute paths', () => {
  const skipped = new Set(['node_modules', '.pnpm-store', '.npm-cache', 'reports'])
  const binary = new Set(['.png', '.webp', '.jpg', '.jpeg', '.ico'])
  const banned = [`/Users/${'ava'}`, `/home/${'ava'}`, `C:\\Users\\${'ava'}`]
  const offenders = []
  const visit = dir => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (skipped.has(entry.name)) continue
      const path = join(dir, entry.name)
      if (entry.isDirectory()) {
        visit(path)
      } else if (entry.isFile() && !binary.has(extname(entry.name))) {
        const text = readFileSync(path, 'utf8')
        if (banned.some(value => text.includes(value))) offenders.push(path.slice(root.length + 1))
      }
    }
  }
  visit(root)
  assert.deepEqual(offenders, [])
  const vendor = JSON.parse(read('src/shared/miravel.tokens.json'))
  assert.ok(!vendor._vendor.upstreamPath.startsWith('/'))
})

test('gitignore and docs keep local reports, secrets and editor files private', () => {
  const lines = read('.gitignore').split(/\r?\n/)
  for (const pattern of ['node_modules/', '.pnpm-store/', '.npm-cache/', 'reports/', '.env', '.env.*', '.DS_Store', '.idea/', '.vscode/', '*.log']) {
    assert.ok(lines.includes(pattern), `${pattern} must be ignored`)
  }
  assert.ok(lines.includes('!.env.example'))
  const readme = read('README.md')
  assert.doesNotMatch(readme, /reports\/evidence|\[P[012]\]\(reports\//, 'public README must not link private reports')
  assert.match(readme, /`reports\/`/)
  assert.match(readme, /git-ignored/)
  assert.ok(existsSync(resolve(root, 'CONTRIBUTING.md')))
  assert.ok(existsSync(resolve(root, 'SECURITY.md')))
  assert.ok(statSync(resolve(root, 'LICENSE')).isFile())
})
