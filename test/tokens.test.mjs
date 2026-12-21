import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve } from 'node:path'
import { BOOT_TOKENS, CORE_TOKENS, FULL_TOKENS, tokensFor } from '../src/shared/tokens.js'
import { DARK, LIGHT } from '../src/shared/palette.js'
import { validateTokens } from '../scripts/check-tokens.mjs'
import { contrastRatio } from '../scripts/check-contrast.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const inventoryRows = JSON.parse(readFileSync(resolve(root, 'src/shared/token-inventory.json'), 'utf8')).tokens
const inventory = inventoryRows.map(row => row.token)
const vendor = JSON.parse(readFileSync(resolve(root, 'src/shared/miravel.tokens.json'), 'utf8'))

test('P0 core remains a 126-key subset of the final overlay', () => {
  assert.equal(Object.keys(CORE_TOKENS).length, 126)
  for (const key of Object.keys(CORE_TOKENS)) assert.ok(key in FULL_TOKENS)
})

test('P1 full overlay is exactly the 264-token inventory and passes check-tokens', () => {
  const keys = Object.keys(tokensFor())
  assert.equal(keys.length, 264)
  assert.deepEqual([...keys].sort(), [...inventory].sort())
  assert.equal(validateTokens(tokensFor()).failures.length, 0)
  const counts = {}
  for (const row of inventoryRows) counts[row.group] = (counts[row.group] ?? 0) + 1
  assert.deepEqual(counts, { static: 82, alias: 141, specific: 22, shiki: 11, gradient: 5, material: 3 })
})

test('every overlay value is a literal {light, dark} pair', () => {
  for (const [key, value] of Object.entries(tokensFor())) {
    assert.deepEqual(Object.keys(value).sort(), ['dark', 'light'], key)
    for (const mode of ['light', 'dark']) {
      assert.equal(typeof value[mode], 'string', `${key}.${mode}`)
      assert.ok(value[mode].trim().length > 0, `${key}.${mode} is empty`)
      assert.doesNotMatch(value[mode], /var\(|color-mix\(/, `${key}.${mode} must not rely on native indirection`)
      assert.ok(!/undefined|NaN/.test(value[mode]), `${key}.${mode} contains a missing value`)
    }
  }
})

test('all 82 statics are literal sRGB derivations with the brief anchors', () => {
  const t = tokensFor()
  const statics = Object.entries(t).filter(([key]) => key.startsWith('--dsw-static-'))
  assert.equal(statics.length, 82)
  for (const [key, value] of statics) {
    for (const mode of ['light', 'dark']) {
      assert.match(value[mode], /^(?:#[0-9A-F]{6}|rgba\(\d{1,3},\d{1,3},\d{1,3},\.[\d]+\))$/, `${key}.${mode}`)
    }
  }
  assert.equal(t['--dsw-static-neutral-00'].light, '#FFFEFF')
  assert.equal(t['--dsw-static-neutral-1000'].light, '#0E1425')
  assert.notEqual(t['--dsw-static-neutral-500'].light, t['--dsw-static-neutral-500'].dark)
  assert.match(t['--dsw-static-green-500-a08'].light, /^rgba\(0,102,93,\.08\)$/)
})

test('shiki and gradient values follow the token-map buckets', () => {
  const t = tokensFor()
  assert.equal(t['--shiki-token-keyword'].light, LIGHT.primary)
  assert.equal(t['--shiki-token-keyword'].dark, DARK.primary)
  assert.equal(t['--shiki-token-string'].light, LIGHT.success)
  assert.equal(t['--shiki-token-number'], undefined, 'DSH shiki has no number token; warning maps to constant')
  assert.equal(t['--shiki-token-constant'].light, LIGHT.warning)
  assert.equal(t['--shiki-token-function'].light, LIGHT.secondary)
  assert.equal(t['--shiki-token-comment'].light, LIGHT.inkMuted)
  assert.equal(t['--shiki-background'].light, LIGHT.recessedWell)
  assert.match(t['--dsw-linear-gradient-think'].light, /^linear-gradient\(180deg, #FFFEFF 20\.19%, transparent 100%\)$/)
  assert.match(t['--dsw-linear-think-select'].dark, /^linear-gradient\(180deg, #1A2236 20\.19%, transparent 100%\)$/)
  for (const key of ['violet', 'blue', 'cyan']) {
    const stops = t[`--dsw-gradient-onboarding-${key}-stops`].light.split(',').map(part => part.trim())
    assert.equal(stops.length, 4, key)
    assert.equal(stops[0].split(/\s+/)[0], stops.at(-1).split(/\s+/)[0], key)
  }
})

test('the eight boot tokens exist and carry the Aether role values', () => {
  const tokens = tokensFor()
  assert.equal(BOOT_TOKENS.length, 8)
  for (const name of BOOT_TOKENS) assert.ok(tokens[name], `${name} missing`)
  assert.deepEqual(tokens['--dsw-alias-bg-base'], { light: LIGHT.canvas, dark: DARK.canvas })
  assert.deepEqual(tokens['--dsw-alias-label-primary'], { light: LIGHT.inkPrimary, dark: DARK.inkPrimary })
  assert.deepEqual(tokens['--dsw-alias-label-secondary'], { light: LIGHT.inkSecondary, dark: DARK.inkSecondary })
  assert.deepEqual(tokens['--dsw-alias-label-tertiary'], { light: LIGHT.inkMuted, dark: DARK.inkMuted })
  assert.deepEqual(tokens['--dsw-alias-markdown-code-block'], { light: LIGHT.recessedWell, dark: DARK.recessedWell })
  assert.deepEqual(tokens['--dsw-specific-sidebar-fill'], { light: LIGHT.chrome, dark: DARK.chrome })
  assert.deepEqual(tokens['--dsw-alias-brand-primary'], { light: LIGHT.primary, dark: DARK.primary })
})

test('inverted primary label stays legible on the primary wordmark badge in both modes', () => {
  const tokens = tokensFor()
  const inverted = tokens['--dsw-alias-label-primary-inverted']
  assert.deepEqual(inverted, { light: LIGHT.surface1, dark: DARK.surface2 })
  for (const mode of ['light', 'dark']) {
    const primary = tokens['--dsw-alias-label-primary'][mode]
    assert.notEqual(inverted[mode], primary, `${mode}: inverted must not equal the wordmark ink`)
    assert.ok(
      contrastRatio(inverted[mode], primary) >= 4.5,
      `${mode}: HARNESS badge lettering must contrast with its background`,
    )
  }
})

test('content surfaces are opaque and left-sidebar values are the solid chrome fallback', () => {
  const t = tokensFor()
  const opaque = [
    '--dsw-alias-bg-layer-1', '--dsw-alias-bg-layer-2', '--dsw-alias-bg-layer-3',
    '--dsw-alias-bg-overlay', '--dsw-alias-bg-module-platform', '--dsw-alias-card-fill',
    '--dsw-alias-settings-card-fill', '--dsw-specific-input-major', '--dsw-alias-markdown-code-block',
    '--dsw-alias-markdown-inline-code', '--dsw-specific-bubble',
  ]
  for (const key of opaque) {
    assert.match(t[key].light, /^#[0-9A-F]{6}$/, `${key} light must be opaque sRGB`)
    assert.match(t[key].dark, /^#[0-9A-F]{6}$/, `${key} dark must be opaque sRGB`)
  }
  assert.deepEqual(t['--dsw-specific-sidebar-fill'], { light: '#EFEFFA', dark: '#101627' })
  assert.deepEqual(t['--dsw-specific-sidebar-tint'], { light: '#EFEFFA', dark: '#101627' })
  for (const name of [
    '--dsw-specific-sidebar-wash-top', '--dsw-specific-sidebar-wash-top-clear',
    '--dsw-specific-sidebar-wash-bottom', '--dsw-specific-sidebar-wash-bottom-clear',
  ]) assert.deepEqual(t[name], { light: 'transparent', dark: 'transparent' }, name)
})

test('menu token defaults stay Regular and modal mask blur is none at both tiers', () => {
  const t = tokensFor()
  assert.deepEqual(t['--dsw-menu-surface-fill'], {
    light: 'rgba(250,248,255,.62)', dark: 'rgba(13,19,38,.52)',
  })
  assert.deepEqual(t['--dsw-menu-backdrop-filter'], {
    light: 'blur(28px) saturate(185%) brightness(1.04)', dark: 'blur(28px) saturate(185%)',
  })
  assert.deepEqual(t['--dsw-mask-blur'], { light: 'none', dark: 'none' })
  assert.deepEqual(tokensFor({ glassTier: 'clear' }), tokensFor({ glassTier: 'regular' }))
})

test('vendored Miravel source carries version, hash and date', () => {
  assert.equal(vendor.$metadata.version, '1.5.0')
  assert.equal(vendor._vendor.version, '1.5.0')
  assert.equal(vendor._vendor.vendoredAt, '2026-12-19')
  assert.match(vendor._vendor.sourceSha256, /^[0-9a-f]{64}$/)
})
