#!/usr/bin/env node
/**
 * Verify the complete overlay against the DSH 0.3.0 inventory:
 * 264 keys = 82 static + 141 alias + 22 specific + 11 shiki + 5 gradient + 3 material.
 * Every value must be a literal {light, dark} pair with no native indirection.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { FULL_TOKENS, tokensFor } from '../src/shared/tokens.js'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const inventory = JSON.parse(await readFile(resolve(root, 'src/shared/token-inventory.json'), 'utf8')).tokens
const expected = Object.fromEntries(inventory.map(row => [row.token, row.group]))
const expectedGroupCounts = { static: 82, alias: 141, specific: 22, shiki: 11, gradient: 5, material: 3 }

const colorLiteral = /^(?:#[0-9A-Fa-f]{6}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|\.\d+))?\s*\)|transparent)$/
const STOP_TOKEN = /^--dsw-gradient-onboarding-(?:blue|cyan|violet)-stops$/
const THINK_TOKEN = /^--dsw-(?:linear-gradient-think|linear-think-select)$/

export function validateTokens(tokens = tokensFor()) {
  const failures = []
  const keys = Object.keys(tokens)
  if (keys.length !== 264) failures.push(`expected 264 tokens, got ${keys.length}`)
  for (const key of Object.keys(FULL_TOKENS)) {
    if (!(key in expected)) failures.push(`unexpected token ${key}`)
  }
  for (const row of inventory) {
    if (!(row.token in tokens)) failures.push(`missing token ${row.token}`)
  }
  if (new Set(keys).size !== keys.length) failures.push('duplicate token key')
  const actualGroupCounts = {}
  for (const key of keys) {
    const group = expected[key] ?? 'unknown'
    actualGroupCounts[group] = (actualGroupCounts[group] ?? 0) + 1
    const value = tokens[key]
    if (value === null || typeof value !== 'object') {
      failures.push(`${key}: value is not an object`)
      continue
    }
    if (Object.keys(value).sort().join(',') !== 'dark,light') failures.push(`${key}: expected only light and dark`)
    for (const mode of ['light', 'dark']) {
      const literal = value[mode]
      if (typeof literal !== 'string' || literal.trim() === '') {
        failures.push(`${key}.${mode}: empty or non-string literal`)
        continue
      }
      if (/var\(|color-mix\(|url\(|expression\(|undefined|NaN/.test(literal)) {
        failures.push(`${key}.${mode}: indirect or invalid literal ${literal}`)
      }
      if (group === 'gradient') {
        if (STOP_TOKEN.test(key)) {
          const stops = literal.split(',').map(part => part.trim())
          if (stops.length !== 4) failures.push(`${key}.${mode}: expected four stop positions`)
          if (stops[0].split(/\s+/)[0] !== stops.at(-1).split(/\s+/)[0]) failures.push(`${key}.${mode}: first and last brand stop should match`)
          let previous = -1
          for (const stop of stops) {
            const match = /^#[0-9A-Fa-f]{6}\s+([\d.]+)%$/.exec(stop)
            if (!match) { failures.push(`${key}.${mode}: invalid gradient stop ${stop}`); continue }
            const at = Number(match[1])
            if (at <= previous) failures.push(`${key}.${mode}: stop positions not ascending`)
            previous = at
          }
        } else if (THINK_TOKEN.test(key)) {
          if (!/^linear-gradient\(180deg, #[0-9A-Fa-f]{6} 20\.19%, transparent 100%\)$/.test(literal)) {
            failures.push(`${key}.${mode}: unexpected think gradient literal`)
          }
        } else {
          failures.push(`${key}.${mode}: unrecognised gradient token`)
        }
      } else if (key === '--dsw-mask-blur') {
        if (literal !== 'none') failures.push(`${key}.${mode}: mask blur must be none`)
      } else if (key === '--dsw-menu-backdrop-filter') {
        if (!/^blur\(\d+px\) saturate\(\d+%\)(?:\s+brightness\([\d.]+\))?$/.test(literal)) failures.push(`${key}.${mode}: invalid menu filter literal`)
      } else if (!colorLiteral.test(literal)) {
        failures.push(`${key}.${mode}: not a literal colour (${literal})`)
      }
    }
  }
  for (const [group, count] of Object.entries(expectedGroupCounts)) {
    if (actualGroupCounts[group] !== count) failures.push(`group ${group}: expected ${count}, got ${actualGroupCounts[group] ?? 0}`)
  }
  // Never claim to override DSH geometry/typography/focus or --dsh-* variables.
  const forbidden = keys.filter(key => /^--dsw-(?:font-|radius-|shadow-|elevation-|focus-|corner-shape)/.test(key) || key.startsWith('--dsh-'))
  for (const key of forbidden) failures.push(`protected token was overridden: ${key}`)

  // Exact Miravel colour pairs for the roles with a named compiled value.
  const exact = {
    '--dsw-alias-bg-base': ['#F7F5FD', '#070C18'],
    '--dsw-alias-bg-layer-1': ['#FFFEFF', '#101627'],
    '--dsw-alias-bg-layer-3': ['#EFEFFA', '#1A2236'],
    '--dsw-alias-label-primary': ['#0E1425', '#E9EDF6'],
    '--dsw-alias-label-secondary': ['#323A4E', '#BDC4D4'],
    '--dsw-alias-label-tertiary': ['#535B6D', '#8E98AF'],
    '--dsw-alias-brand-primary': ['#59459C', '#C4B5FC'],
    '--dsw-alias-button-primary-fill': ['#59459C', '#C4B5FC'],
    '--dsw-alias-state-success-primary': ['#00665D', '#5AD4BC'],
    '--dsw-alias-state-warn-primary': ['#8A5900', '#ECC06E'],
    '--dsw-alias-state-error-primary': ['#A03242', '#F38388'],
    '--dsw-specific-sidebar-fill': ['#EFEFFA', '#101627'],
    '--dsw-specific-bubble': ['#EEEBFE', '#241E3C'],
    '--dsw-specific-input-major': ['#FFFEFF', '#101627'],
    '--dsw-alias-markdown-code-block': ['#F3F1FB', '#0B101E'],
    '--dsw-specific-menu': ['rgba(250,248,255,.62)', 'rgba(13,19,38,.52)'],
    '--dsw-mask-blur': ['none', 'none'],
  }
  for (const [key, [light, dark]] of Object.entries(exact)) {
    if (tokens[key]?.light !== light || tokens[key]?.dark !== dark) {
      failures.push(`${key}: expected ${light} / ${dark}, got ${tokens[key]?.light} / ${tokens[key]?.dark}`)
    }
  }
  return { failures, actualGroupCounts, counts: { total: keys.length, ...actualGroupCounts } }
}

async function main() {
  const tokens = tokensFor()
  const result = validateTokens(tokens)
  await mkdir(resolve(root, 'reports'), { recursive: true })
  await writeFile(resolve(root, 'reports/tokens.json'), `${JSON.stringify({
    generatedAt: new Date().toISOString(),
    passed: result.failures.length === 0,
    counts: result.counts,
    failures: result.failures,
  }, null, 2)}\n`, 'utf8')
  if (result.failures.length > 0) {
    console.error(`FAIL ${result.failures.length} token issue(s)`)
    for (const failure of result.failures.slice(0, 30)) console.error(`  ${failure}`)
    process.exitCode = 1
    return
  }
  console.log(`PASS 264/264 tokens: 82 static + 141 alias + 22 specific + 11 shiki + 5 gradient + 3 material`)
  console.log('all values literal {light, dark}; no var()/color-mix(); no protected font/radius/shadow/elevation/focus/--dsh override')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main()
