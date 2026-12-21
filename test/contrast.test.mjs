import test from 'node:test'
import assert from 'node:assert/strict'
import {
  contrastRatio,
  evaluateContrast,
  over,
  parseColor,
  sampleAurora,
} from '../scripts/check-contrast.mjs'
import { DEFAULT_CONFIG, washIsLow, normalizeConfig } from '../src/shared/config.js'
import { AURORA_WASH, veilColor } from '../src/shared/wallpaper.js'

const report = evaluateContrast(DEFAULT_CONFIG)
const group = (name) => report.groups.find(entry => entry.group === name)

test('all default hard gates pass', () => {
  assert.equal(report.failures.length, 0, report.failures.map(row => `${row.group} ${row.role} ${row.ratio}`).join('\n'))
  assert.ok(report.checks.every(row => row.ratio >= 4.5))
  assert.ok(report.checks.length >= 95)
})

test('worst-case custom wallpaper matches the design table', () => {
  const expected = {
    'worst-light-direct': 4.57,
    'worst-dark-direct': 4.70,
    'worst-light-regular-glass': 5.70,
    'worst-dark-regular-glass': 5.62,
    'worst-light-clear-glass': 5.24,
    'worst-dark-clear-glass': 5.19,
  }
  for (const [name, minimum] of Object.entries(expected)) {
    const entry = group(name)
    assert.ok(entry, name)
    assert.equal(entry.roleAtMinimum, 'inkMuted', name)
    assert.equal(entry.minimum, minimum, name)
    assert.equal(entry.passed, true, name)
  }
  assert.ok(group('worst-light-regular-glass').minimum >= group('worst-light-clear-glass').minimum)
  assert.ok(group('worst-dark-regular-glass').minimum >= group('worst-dark-clear-glass').minimum)
})

test('the wash 86 composition is the real alpha composite of pure image colors', () => {
  const lightVeil = parseColor(veilColor('light', 86))
  assert.equal(lightVeil.a, 0.86)
  const lightStage = over(lightVeil, parseColor('#000000'))
  assert.ok(Math.abs(lightStage.r - 212.42) < 0.01)
  assert.ok(Math.abs(lightStage.g - 210.7) < 0.01)
  assert.ok(Math.abs(lightStage.b - 217.58) < 0.01)
  const darkStage = over(parseColor(veilColor('dark', 86)), parseColor('#FFFFFF'))
  assert.ok(contrastRatio('#535B6D', lightStage) >= 4.5)
  assert.ok(contrastRatio('#8E98AF', darkStage) >= 4.5)
})

test('Aurora samples both stage shapes and both in-region washes pass', () => {
  assert.deepEqual(report.aurora.light.stages, ['conversation', 'right-sidebar'])
  assert.deepEqual(report.aurora.dark.stages, ['conversation', 'right-sidebar'])
  assert.ok(report.aurora.light.samples >= 4800)
  assert.ok(group('aurora-light').passed)
  assert.ok(group('aurora-dark').passed)
  assert.equal(AURORA_WASH.light, 0.16)
  assert.equal(AURORA_WASH.dark, 0.68)
  // Recompute one stage directly: the reported minima must survive.
  const recomputed = sampleAurora('dark')
  for (const role of ['inkPrimary', 'inkSecondary', 'inkMuted']) {
    assert.ok(recomputed.minByRole[role] >= 4.5, role)
  }
  assert.ok(report.aurora.dark.minByRole.inkMuted >= 4.5)
  assert.ok(report.aurora.light.minByRole.inkMuted >= 4.5)
})

test('lowering the wash below 86 is visibly a warning-only user choice', () => {
  assert.equal(washIsLow(DEFAULT_CONFIG), false)
  assert.equal(washIsLow(normalizeConfig({ ...DEFAULT_CONFIG, wallpaperWash: 85 })), true)
  assert.equal(washIsLow(normalizeConfig({ ...DEFAULT_CONFIG, wallpaperWash: 200 })), false) // clamped to 90, safe side
  assert.equal(normalizeConfig({ ...DEFAULT_CONFIG, wallpaperWash: 200 }).wallpaperWash, 90)
  const low = evaluateContrast({ ...DEFAULT_CONFIG, wallpaperWash: 0 })
  assert.ok(low.failures.length > 0, '0% wash is below AA and must be reported as such')
  assert.ok(report.advisoryLowWash.some(row => row.role === 'inkMuted' && row.pass === false))
  // The hard gate remains evaluated at the shipped default.
  assert.equal(report.config.wallpaperWash, 86)
})

test('shiki and opaque content surfaces are gated', () => {
  const shiki = report.groups.filter(entry => entry.group.startsWith('shiki-'))
  assert.equal(shiki.length, 2)
  assert.ok(shiki.every(entry => entry.passed && entry.checks === 10))
  const surfaces = report.groups.filter(entry => entry.group.startsWith('surface-'))
  assert.ok(surfaces.length >= 18)
  assert.ok(surfaces.every(entry => entry.passed))
})

test('accent measurements are disclosed separately and never hidden as body-ink passes', () => {
  assert.ok(Array.isArray(report.advisoryAccents))
  assert.ok(report.advisoryAccents.some(row => row.group === 'worst-light-direct' && row.role === 'link' && row.pass === false))
  assert.ok(report.checks.every(row => ['inkPrimary', 'inkSecondary', 'inkMuted', '--shiki-'].some(role => row.role === role || row.role.startsWith('--shiki-'))))
})
