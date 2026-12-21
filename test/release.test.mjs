import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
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
  assert.equal(pkg.repository.url, 'git+https://github.com/XREAL1TY/dsh-theme-miravel.git')
  assert.equal(pkg.homepage, 'https://github.com/XREAL1TY/dsh-theme-miravel#readme')
  assert.equal(pkg.bugs.url, 'https://github.com/XREAL1TY/dsh-theme-miravel/issues')
  assert.equal(pkg.packageManager, 'pnpm@12.8.1')
  assert.match(pkg.engines.node, /^>=24/)
  assert.ok(pkg.files.includes('LICENSE'))
  assert.ok(pkg.files.includes('README.zh-CN.md'))
  assert.ok(pkg.files.includes('scripts'), 'published scripts need their build sources')
  assert.ok(pkg.files.includes('test'), 'published package should include its tests')
  assert.ok(!pkg.files.includes('reports'), 'private verification reports are not published')
  assert.equal(pkg.scripts.prepack, 'node scripts/build.mjs')
})

test('GitHub Plugin Manager installation is documented and needs no install-time build', () => {
  for (const file of ['index.js', 'client.js', 'cordis.patch.yml', 'icon.svg', 'locale/*.json', 'README.zh-CN.md']) {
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
  assert.match(readme, /\*\*Plugins -> Add plugin\*\*/)
  assert.match(readme, /https:\/\/github\.com\/XREAL1TY\/dsh-theme-miravel/)
  assert.match(readme, /already installed/)
  assert.doesNotMatch(readme, /add the package directory/)
  assert.doesNotMatch(readme, /git clone <repository-url>/)
})

test('English is the pure-English default README and Simplified Chinese mirrors its presentation', () => {
  const english = read('README.md')
  const chinese = read('README.zh-CN.md')
  assert.doesNotMatch(english, /[^\x00-\x7F]/, 'default README must contain English text only')
  assert.match(english, /English \| <a href="README.zh-CN.md">Chinese \(Simplified\)<\/a>/)
  assert.match(chinese, /简体中文 \| <a href="README.md">English<\/a>/)
  assert.match(chinese, /从 GitHub 安装/)

  const dshBadge = '<a href="https://github.com/deepseek-ai/deepseek-harness"><img src="https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white" alt="powered by dsh"></a>'
  const licenseBadge = '<a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a>'
  for (const [name, doc] of [['README.md', english], ['README.zh-CN.md', chinese]]) {
    const firstSection = doc.indexOf('## ')
    for (const badge of [dshBadge, licenseBadge]) {
      const at = doc.indexOf(badge)
      assert.ok(at > 0, `${name} must keep the linked badge artwork unchanged`)
      assert.ok(at < firstSection, `${name} badges belong in the header, before the first section`)
    }
    assert.doesNotMatch(doc, /Built for DeepSeek Harness|为 DeepSeek Harness 打造/, `${name} has no separate platform attribution section`)
    for (const asset of ['icon.svg', 'docs/assets/preview-light.webp', 'docs/assets/preview-dark.webp', 'docs/assets/dsh-logo.svg']) {
      assert.ok(doc.includes(asset), `${name} must reference ${asset}`)
      assert.ok(statSync(resolve(root, asset)).size > 0, `${asset} exists and is non-empty`)
    }
  }
  const logo = readFileSync(resolve(root, 'docs/assets/dsh-logo.svg'))
  assert.equal(createHash('sha256').update(logo).digest('hex'), '035b68e57ac4490f6880e25f4e7f534d7b50b249308ccea77af34cc5d9e840c3')
  assert.match(read('THIRD_PARTY_NOTICES.md'), /docs\/assets\/dsh-logo\.LICENSE/)
  assert.match(read('docs/assets/dsh-logo.LICENSE'), /^MIT License\n\nCopyright \(c\) 2026 DeepSeek/)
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
