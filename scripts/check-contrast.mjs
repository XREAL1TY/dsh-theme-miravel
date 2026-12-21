#!/usr/bin/env node
/**
 * Contrast gate for the default theme, its worst-case wallpaper, both glass
 * tiers and the no-wash Aurora fallback. Ratios are computed from the
 * actual literal tokens and alpha compositing, not from design estimates.
 *
 * Failing any default gate exits 1. A wash below the default is advisory only:
 * the UI warns the user, and this reporter lists the effect without gating it.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { AURORA, DARK, GLASS, LIGHT } from '../src/shared/palette.js'
import { DEFAULT_CONFIG, normalizeConfig } from '../src/shared/config.js'
import { tokensFor } from '../src/shared/tokens.js'
import { AURORA_POOLS, AURORA_WASH, veilColor } from '../src/shared/wallpaper.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const MIN = 4.5
const MODES = ['light', 'dark']
const TIERS = ['regular', 'clear']

export function parseColor(input) {
  const value = String(input).trim()
  if (value === 'transparent') return { r: 0, g: 0, b: 0, a: 0 }
  const hex = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(value)
  if (hex) {
    const n = Number.parseInt(hex[1], 16)
    return {
      r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255,
      a: hex[2] === undefined ? 1 : Number.parseInt(hex[2], 16) / 255,
    }
  }
  const rgba = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/i.exec(value)
  if (rgba) return { r: Number(rgba[1]), g: Number(rgba[2]), b: Number(rgba[3]), a: rgba[4] === undefined ? 1 : Number(rgba[4]) }
  throw new TypeError(`unsupported colour literal: ${value}`)
}

/** Composite a foreground (possibly alpha) over an opaque background. */
export function over(foreground, background) {
  const a = foreground.a ?? 1
  return {
    r: foreground.r * a + background.r * (1 - a),
    g: foreground.g * a + background.g * (1 - a),
    b: foreground.b * a + background.b * (1 - a),
    a: 1,
  }
}

const toLinear = (channel) => {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function luminance(color) {
  const { r, g, b } = color
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b)
}

export function contrastRatio(left, right) {
  const a = luminance(typeof left === 'string' ? parseColor(left) : left)
  const b = luminance(typeof right === 'string' ? parseColor(right) : right)
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
}

export const round2 = (value) => Math.round(value * 100) / 100

const FOREGROUND_ROLES = Object.freeze([
  ['inkPrimary', '--dsw-alias-label-primary'],
  ['inkSecondary', '--dsw-alias-label-secondary'],
  ['inkMuted', '--dsw-alias-label-tertiary'],
  ['link', '--dsw-alias-link'],
  ['success', '--dsw-alias-state-success-primary'],
  ['warning', '--dsw-alias-state-warn-primary'],
  ['danger', '--dsw-alias-state-error-primary'],
  ['brand', '--dsw-alias-brand-primary'],
])

const INK_GROUP = FOREGROUND_ROLES.slice(0, 3)
const ACCENT_ROLES = FOREGROUND_ROLES.slice(3)

function pushCheck(results, record) {
  results.checks.push(record)
  if (!record.pass) results.failures.push(record)
}

/**
 * Evaluate the hard gates for a config. The default config is the gate; a
 * lower wash can be passed to show the advisory effect.
 */
export function evaluateContrast(configInput = DEFAULT_CONFIG) {
  const config = normalizeConfig(configInput)
  const tokens = tokensFor(config)
  const results = {
    generatedAt: new Date().toISOString(),
    config,
    minimum: MIN,
    checks: [], failures: [], groups: [],
  }
  const addGrouped = (group, mode, foregrounds, surface, background) => {
    for (const [role, token] of foregrounds) {
      const fg = tokens[token][mode]
      const ratio = contrastRatio(fg, surface)
      pushCheck(results, {
        group, mode, role, foreground: fg, background, threshold: MIN,
        ratio: round2(ratio), pass: ratio + 1e-9 >= MIN,
      })
    }
  }

  // ── Worst custom wallpaper: light pure black, dark pure white, wash 86 ──
  for (const mode of MODES) {
    const veil = parseColor(veilColor(mode, config.wallpaperWash))
    const worstImage = mode === 'light' ? { r: 0, g: 0, b: 0, a: 1 } : { r: 255, g: 255, b: 255, a: 1 }
    const stage = over(veil, worstImage)
    const stageHex = `rgb(${stage.r.toFixed(2)},${stage.g.toFixed(2)},${stage.b.toFixed(2)})`
    addGrouped(`worst-${mode}-direct`, mode, INK_GROUP, stage, stageHex)
    recordAccents(results, `worst-${mode}-direct`, mode, ACCENT_ROLES, tokens, stage, stageHex)
    for (const tier of TIERS) {
      const tint = parseColor(GLASS[tier][mode].tint)
      const glassSurface = over(tint, stage)
      const surfaceHex = `rgb(${glassSurface.r.toFixed(2)},${glassSurface.g.toFixed(2)},${glassSurface.b.toFixed(2)})`
      addGrouped(`worst-${mode}-${tier}-glass`, mode, INK_GROUP, glassSurface, surfaceHex)
      recordAccents(results, `worst-${mode}-${tier}-glass`, mode, ACCENT_ROLES, tokens, glassSurface, surfaceHex)
    }
    // A lower wash is informational only: never part of the hard gate.
    if (config.wallpaperWash !== 0) {
      const lowVeil = parseColor(veilColor(mode, 0))
      const lowStage = over(lowVeil, worstImage)
      results.advisoryLowWash = results.advisoryLowWash ?? []
      for (const [role, token] of INK_GROUP) {
        const ratio = contrastRatio(tokens[token][mode], lowStage)
        results.advisoryLowWash.push({ mode, role, ratio: round2(ratio), pass: ratio + 1e-9 >= MIN })
      }
    }
  }

  // ── Aurora: sample the real gradient/pool geometry, including overlap ──
  for (const mode of MODES) {
    const aurora = sampleAurora(mode)
    for (const [role, token] of INK_GROUP) {
      const ratio = aurora.minByRole[role]
      pushCheck(results, {
        group: `aurora-${mode}`, mode, role, foreground: tokens[token][mode],
        background: aurora.sampleAt[role], threshold: MIN,
        ratio: round2(ratio), pass: ratio + 1e-9 >= MIN,
      })
    }
    results.aurora = results.aurora ?? {}
    results.aurora[mode] = {
      wash: AURORA_WASH[mode],
      samples: aurora.samples,
      stages: aurora.stages,
      minByRole: Object.fromEntries(Object.entries(aurora.minByRole).map(([role, ratio]) => [role, round2(ratio)])),
    }
  }

  // ── Shiki on the recessed well (11 tokens; background is the surface) ──
  for (const mode of MODES) {
    const shikiBackground = tokens['--shiki-background'][mode]
    for (const [name, value] of Object.entries(tokens)) {
      if (!name.startsWith('--shiki-') || name === '--shiki-background') continue
      const ratio = contrastRatio(value[mode], shikiBackground)
      pushCheck(results, {
        group: `shiki-${mode}`, mode, role: name, foreground: value[mode],
        background: shikiBackground, threshold: MIN, ratio: round2(ratio), pass: ratio + 1e-9 >= MIN,
      })
    }
  }

  // ── Opaque content surfaces: labels must not collapse off the stage ────
  const surfaceTokens = [
    ['--dsw-alias-bg-base', 'bg-base'],
    ['--dsw-alias-bg-layer-1', 'surface1'],
    ['--dsw-alias-bg-layer-2', 'surface1/layer2'],
    ['--dsw-alias-bg-layer-3', 'surface2'],
    ['--dsw-alias-bg-overlay', 'overlay'],
    ['--dsw-alias-card-fill', 'card'],
    ['--dsw-alias-markdown-code-block', 'code-block'],
    ['--dsw-alias-markdown-inline-code', 'inline-code'],
    ['--dsw-specific-input-major', 'input'],
  ]
  for (const mode of MODES) {
    for (const [backgroundToken, label] of surfaceTokens) {
      const surface = tokens[backgroundToken][mode]
      for (const [role, token] of INK_GROUP) {
        const ratio = contrastRatio(tokens[token][mode], surface)
        pushCheck(results, {
          group: `surface-${mode}-${label}`, mode, role, foreground: tokens[token][mode],
          background: surface, threshold: MIN, ratio: round2(ratio), pass: ratio + 1e-9 >= MIN,
        })
      }
    }
  }

  for (const group of [...new Set(results.checks.map(check => check.group))]) {
    const rows = results.checks.filter(check => check.group === group)
    results.groups.push({
      group,
      mode: rows[0].mode,
      minimum: round2(Math.min(...rows.map(row => row.ratio))),
      roleAtMinimum: rows.reduce((best, row) => row.ratio < best.ratio ? row : best).role,
      checks: rows.length,
      passed: rows.every(row => row.pass),
    })
  }
  return results
}

/**
 * Semantic accents are not body ink. The design fixes link→secondary and
 * warning→warning, whose light values are AA on opaque surfaces but not on a
 * worst-case black wallpaper behind an 86% veil. Keep these measurements
 * visible as advisory (never as a claim that every accent passes on a photo).
 */
function recordAccents(results, group, mode, roles, tokens, surface, background) {
  results.advisoryAccents = results.advisoryAccents ?? []
  for (const [role, token] of roles) {
    const ratio = contrastRatio(tokens[token][mode], surface)
    results.advisoryAccents.push({
      group, mode, role, foreground: tokens[token][mode], background,
      ratio: round2(ratio), pass: ratio + 1e-9 >= MIN,
    })
  }
}

function gradientStops(mode) {
  return [...AURORA[mode].matchAll(/#[0-9A-F]{6}\s+(\d+)%/gi)].map((match, index, all) => {
    const percent = Number(match[1]) / 100
    const hex = AURORA[mode].slice(match.index).match(/^#[0-9A-F]{6}/i)[0]
    void all
    return { at: percent, color: parseColor(hex) }
  })
}

function sampleGradient(stops, t) {
  if (t <= stops[0].at) return { ...stops[0].color }
  for (let index = 1; index < stops.length; index++) {
    if (t <= stops[index].at) {
      const left = stops[index - 1]
      const right = stops[index]
      const k = (t - left.at) / (right.at - left.at)
      return {
        r: left.color.r + (right.color.r - left.color.r) * k,
        g: left.color.g + (right.color.g - left.color.g) * k,
        b: left.color.b + (right.color.b - left.color.b) * k,
        a: 1,
      }
    }
  }
  return { ...stops.at(-1).color }
}

function poolAlpha(pool, mode, x, y, width, height) {
  const u = (x - pool.x) * width
  const v = (y - pool.y) * height
  const maxU = Math.max(pool.x, 1 - pool.x) * width
  const maxV = Math.max(pool.y, 1 - pool.y) * height
  const distance = Math.sqrt((u / maxU) ** 2 + (v / maxV) ** 2)
  return distance < pool.end ? pool.opacity * (1 - distance / pool.end) : 0
}

/**
 * Sample a fine grid over typical wide conversation and narrow Sidebar
 * aspects. The CSS layer order is: wash, astral, cyan, amethyst, base — so
 * the compositor applies base first and walks that list backwards.
 */
export function sampleAurora(mode) {
  const steps = 48
  const stages = [{ name: 'conversation', width: 1280, height: 720 }, { name: 'right-sidebar', width: 420, height: 820 }]
  const stops = gradientStops(mode)
  const inks = Object.fromEntries(FOREGROUND_ROLES.map(([role, token]) => [role, tokensFor()[token][mode]]))
  const minByRole = Object.fromEntries(FOREGROUND_ROLES.map(([role]) => [role, Infinity]))
  const sampleAt = Object.fromEntries(FOREGROUND_ROLES.map(([role]) => [role, '']))
  let samples = 0
  for (const stage of stages) {
    const W = stage.width
    const H = stage.height
    for (let iy = 0; iy <= steps; iy++) {
      for (let ix = 0; ix <= steps; ix++) {
        const x = ix / steps
        const y = iy / steps
        const angle = 135 * Math.PI / 180
        const dx = Math.sin(angle)
        const dy = -Math.cos(angle)
        const length = Math.abs(W * dx) + Math.abs(H * dy)
        const projection = (((x - 0.5) * W * dx + (y - 0.5) * H * dy) / length) + 0.5
        let color = sampleGradient(stops, Math.min(1, Math.max(0, projection)))
        // CSS paints list order backwards: base, amethyst, cyan, astral, wash.
        for (const pool of [...AURORA_POOLS].reverse()) {
          const a = poolAlpha(pool, mode, x, y, W, H)
          if (a > 0) {
            const rgb = pool.rgb.split(',').map(Number)
            color = over({ r: rgb[0], g: rgb[1], b: rgb[2], a }, color)
          }
        }
        color = over({ ...parseColor(mode === 'dark' ? DARK.canvas : LIGHT.canvas), a: AURORA_WASH[mode] }, color)
        samples++
        for (const [role, token] of FOREGROUND_ROLES) {
          const ratio = contrastRatio(inks[role], color)
          if (ratio < minByRole[role]) {
            minByRole[role] = ratio
            sampleAt[role] = `rgb(${color.r.toFixed(2)},${color.g.toFixed(2)},${color.b.toFixed(2)}) at ${stage.name} ${(x * 100).toFixed(1)}%,${(y * 100).toFixed(1)}%`
          }
        }
      }
    }
  }
  return { minByRole, sampleAt, samples, stages: stages.map(stage => stage.name) }
}

function markdownReport(report) {
  const lines = [
    '# Miravel contrast report',
    '',
    `Generated: ${report.generatedAt}`,
    '',
    `Hard gate: WCAG contrast ≥ ${report.minimum}:1 for all listed text roles.`,
    `Default wash: ${report.config.wallpaperWash}%. Custom worst image: light = pure black, dark = pure white.`,
    '',
    '| Group | Mode | Min ratio | Role at minimum | Checks | Result |',
    '| --- | --- | ---: | --- | ---: | --- |',
    ...report.groups.map(group => `| ${group.group} | ${group.mode} | ${group.minimum.toFixed(2)} | ${group.roleAtMinimum} | ${group.checks} | ${group.passed ? 'PASS' : 'FAIL'} |`),
    '',
    '## Aurora sample details',
    '',
    ...MODES.map(mode => `- **${mode}**: in-region canvas wash α=${report.aurora[mode].wash}; ${report.aurora[mode].samples} samples over ${report.aurora[mode].stages.join(' + ')}; minimum by role: ${Object.entries(report.aurora[mode].minByRole).map(([role, ratio]) => `${role} ${ratio.toFixed(2)}`).join(', ')}.`),
    '',
    '## Advisory: wash at 0%',
    '',
    'Lowering the wash is permitted by the UI with a warning. At 0%, the inkMuted gate is expected to fail; this is shown for information and is not part of the default gate.',
    '',
    ...(report.advisoryLowWash ?? []).map(row => `- ${row.mode} ${row.role}: ${row.ratio.toFixed(2)} ${row.pass ? 'PASS' : 'below AA (advisory)'}`),
    '',
    '## Advisory: semantic accents on wallpaper',
    '',
    'The hard gate covers body ink (primary/secondary/muted). Link, warning and other accents follow the source palette; their measured values over the worst-case image are advisory.',
    '',
    ...(report.advisoryAccents ?? []).filter(row => row.group.includes('-direct') || row.group.startsWith('worst-')).map(row => `- ${row.group} ${row.role}: ${row.ratio.toFixed(2)} ${row.pass ? 'PASS' : 'below AA (advisory)'}`),
    '',
    report.failures.length === 0 ? '## Result: PASS — all default hard gates passed.' : `## Result: FAIL — ${report.failures.length} default checks below ${report.minimum}:1.`,
    '',
  ]
  return lines.join('\n')
}

async function main() {
  const report = evaluateContrast(DEFAULT_CONFIG)
  await mkdir(resolve(root, 'reports'), { recursive: true })
  await writeFile(resolve(root, 'reports/contrast.json'), `${JSON.stringify(report, null, 2)}\n`, 'utf8')
  await writeFile(resolve(root, 'reports/contrast.md'), markdownReport(report), 'utf8')
  for (const group of report.groups) {
    console.log(`${group.passed ? 'PASS' : 'FAIL'}  ${group.group.padEnd(34)} min ${group.minimum.toFixed(2)} (${group.roleAtMinimum})`)
  }
  console.log(`fresh custom worst-case check: light ${contrastRatio(tokensFor()['--dsw-alias-label-tertiary'].light, over(parseColor(veilColor('light', 86)), { r: 0, g: 0, b: 0, a: 1 })).toFixed(2)}`)
  if (report.failures.length > 0) {
    console.error(`\n${report.failures.length} contrast gate(s) failed. See reports/contrast.md`)
    for (const failure of report.failures.slice(0, 20)) console.error(`  ${failure.group} ${failure.role} ${failure.foreground} on ${failure.background}: ${failure.ratio}`)
    process.exitCode = 1
  } else {
    console.log('\nAll default contrast gates passed; reports/contrast.md written.')
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
