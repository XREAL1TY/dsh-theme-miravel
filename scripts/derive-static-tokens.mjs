#!/usr/bin/env node
/**
 * Derive the 82 DSH static tokens from Miravel anchors in OKLCH.
 *
 * These are "Miravel-anchored derivations", not official Miravel tokens. The
 * output is written as literal sRGB into src/shared/static-tokens.js and
 * consumed there at runtime. Re-run only when the palette anchors change.
 */
import { writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const toRgb = (hex) => {
  const n = Number.parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const toLinear = (c) => {
  const x = c / 255
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4
}
const toGamma = (x) => x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055
const clamp = (x) => Math.max(0, Math.min(1, x))
const hex2 = (x) => Math.round(clamp(x) * 255).toString(16).padStart(2, '0')
const srgbToOklab = (hex) => {
  const [r, g, b] = toRgb(hex).map(toLinear)
  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b
  const l_ = Math.cbrt(l)
  const m_ = Math.cbrt(m)
  const s_ = Math.cbrt(s)
  return {
    L: 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_,
    a: 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_,
    b: 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_,
  }
}
const oklch = (hex) => {
  const { L, a, b } = srgbToOklab(hex)
  return { L, C: Math.hypot(a, b), h: (Math.atan2(b, a) * 180 / Math.PI + 360) % 360 }
}
const oklchToHex = ({ L, C, h }) => {
  const a = C * Math.cos(h * Math.PI / 180)
  const b = C * Math.sin(h * Math.PI / 180)
  const l_ = L + 0.3963377774 * a + 0.2158037573 * b
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b
  const s_ = L - 0.0894841775 * a - 1.291485548 * b
  const l = l_ ** 3
  const m = m_ ** 3
  const s = s_ ** 3
  const r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s
  const bl = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  return `#${hex2(toGamma(r))}${hex2(toGamma(g))}${hex2(toGamma(bl))}`
}
const interpolate = (left, right, t) => {
  if (t === 0) return left
  if (t === 1) return right
  const a = oklch(left)
  const b = oklch(right)
  let dh = b.h - a.h
  if (dh > 180) dh -= 360
  if (dh < -180) dh += 360
  return oklchToHex({ L: a.L + (b.L - a.L) * t, C: a.C + (b.C - a.C) * t, h: a.h + dh * t })
}
const rampAt = (anchors, pos) => {
  const sorted = [...anchors].sort((a, b) => a[0] - b[0])
  if (pos <= sorted[0][0]) return sorted[0][1]
  if (pos >= sorted.at(-1)[0]) return sorted.at(-1)[1]
  for (let i = 1; i < sorted.length; i++) {
    const [rightPos, right] = sorted[i]
    const [leftPos, left] = sorted[i - 1]
    if (pos <= rightPos) return interpolate(left, right, (pos - leftPos) / (rightPos - leftPos))
  }
  return sorted.at(-1)[1]
}

// Light ramps run from a pale tint (low steps) to a deep shade (high steps).
// Dark colour ramps run from a deep tint to a bright accent; the neutral dark
// ramps keep DSH's literal scale (00 remains white, 1000 remains black-ish).
const ramps = {
  light: {
    neutral: [[0, '#FFFEFF'], [50, '#FCFBFE'], [100, '#F7F5FD'], [150, '#F3F1FB'], [200, '#EFEFFA'], [300, '#DFDDEB'], [400, '#C4C2D2'], [500, '#ABAABF'], [550, '#9998AD'], [600, '#85869D'], [700, '#676A80'], [800, '#42475C'], [850, '#323A4E'], [900, '#232A3C'], [1000, '#0E1425']],
    neutralB: [[0, '#FFFEFF'], [50, '#F9F8FE'], [55, '#F7F6FD'], [60, '#F5F4FC'], [75, '#F2F1FA'], [90, '#F0EFFA'], [100, '#EFEFFA'], [150, '#E9E8F5'], [200, '#E2E1F0'], [300, '#CECFE2'], [310, '#C8CADE'], [400, '#AEB2C8'], [500, '#959BB3'], [600, '#7C849D'], [700, '#626B85'], [750, '#565F79'], [800, '#4A536C'], [850, '#3E475F'], [875, '#364056'], [900, '#2B344A'], [950, '#202940'], [1000, '#0E1425']],
    blue: [[50, '#EAF8FA'], [50.5, '#E7F7F9'], [75, '#DDF4F6'], [100, '#E1F3F5'], [300, '#A7DADE'], [400, '#7ABBC2'], [450, '#57A1AA'], [500, '#2F747E'], [600, '#235C66'], [800, '#123C46'], [900, '#0B2C35'], [950, '#061C23']],
    deepseek: [[50, '#F5F2FE'], [100, '#EEEBFE'], [200, '#DAD3F6'], [300, '#C4B8EE'], [400, '#9D8AD4'], [450, '#8069BC'], [500, '#59459C'], [600, '#47367F'], [700, '#352966'], [800, '#271F4D'], [900, '#1B1538']],
    green: [[100, '#DEF5F1'], [400, '#4CA99E'], [500, '#00665D'], [900, '#032C26']],
    amber: [[100, '#FAEFDF'], [400, '#B78625'], [500, '#8A5900'], [600, '#6A4300'], [900, '#33250A']],
    red: [[50, '#FEF5F5'], [100, '#FEE8E9'], [400, '#CF6977'], [500, '#A03242'], [600, '#862331'], [900, '#3C191C']],
    violet: [[400, '#8E7BCB'], [600, '#59459C']],
  },
  dark: {
    neutral: [[0, '#FFFEFF'], [50, '#F1F2F9'], [100, '#DEE1EC'], [150, '#C9CEDA'], [200, '#B6BCCC'], [250, '#A3AABE'], [300, '#9199AE'], [400, '#70788E'], [500, '#596178'], [550, '#4B5369'], [600, '#3E465B'], [700, '#2A3247'], [800, '#1A2236'], [850, '#141C2E'], [900, '#101627'], [1000, '#070C18']],
    neutralB: [[0, '#FFFEFF'], [50, '#F3F5FB'], [55, '#EEF1F9'], [60, '#E8ECF6'], [75, '#DDE2EF'], [90, '#D0D6E5'], [100, '#C6CDDF'], [150, '#B8C0D3'], [200, '#AEB6CB'], [300, '#919BB5'], [310, '#8B95B0'], [400, '#707B98'], [500, '#596581'], [600, '#45506A'], [700, '#303B54'], [750, '#29334B'], [800, '#222C43'], [850, '#1B2438'], [875, '#172033'], [900, '#131C2F'], [950, '#0C1425'], [1000, '#070C18']],
    blue: [[50, '#071E26'], [50.5, '#082129'], [75, '#0A262D'], [100, '#0B292E'], [300, '#1A5560'], [400, '#4E9FA9'], [450, '#6DBAC2'], [500, '#8BD2D8'], [600, '#A6DFE4'], [800, '#C4ECEF'], [900, '#D9F5F6'], [950, '#ECFCFC']],
    deepseek: [[50, '#1B1533'], [100, '#241E3C'], [200, '#342B58'], [300, '#4B3E7E'], [400, '#8A75C8'], [450, '#A894E4'], [500, '#C4B5FC'], [600, '#D4C8FF'], [700, '#DED4FF'], [800, '#E7DFFF'], [900, '#EEEBFE']],
    green: [[100, '#032C26'], [400, '#1F897B'], [500, '#5AD4BC'], [900, '#B8F1E5']],
    amber: [[100, '#33250A'], [400, '#CC9B45'], [500, '#ECC06E'], [600, '#F2D08F'], [900, '#FCF3DD']],
    red: [[50, '#2B1114'], [100, '#3C191C'], [400, '#D7646B'], [500, '#F38388'], [600, '#F8A2A6'], [900, '#FFE4E5']],
    violet: [[400, '#C4B5FC'], [600, '#9F8BE4']],
  },
}

const familyOf = (name) => {
  if (name.startsWith('neutral-bluish-')) return ['neutralB', name.slice('neutral-bluish-'.length)]
  if (name.startsWith('neutral-')) return ['neutral', name.slice('neutral-'.length)]
  return [name.split('-')[0], name.split('-').slice(1).join('-')]
}
const staticNames = [
  ...['amber-100','amber-400','amber-500','amber-600','amber-900','blue-100','blue-300','blue-400','blue-450','blue-50','blue-500','blue-50p','blue-600','blue-75','blue-800','blue-900','blue-950','deepseek-100','deepseek-200','deepseek-300','deepseek-400','deepseek-450','deepseek-50','deepseek-500','deepseek-600','deepseek-700-delete','deepseek-800','deepseek-900','green-100','green-400','green-500','green-500-a08','green-500-a12','green-900','neutral-00','neutral-100','neutral-1000','neutral-150','neutral-200','neutral-250','neutral-300','neutral-400','neutral-50','neutral-500','neutral-550','neutral-600','neutral-700','neutral-800','neutral-850','neutral-900','neutral-bluish-00','neutral-bluish-100','neutral-bluish-1000','neutral-bluish-150','neutral-bluish-200','neutral-bluish-300','neutral-bluish-310','neutral-bluish-400','neutral-bluish-50','neutral-bluish-500','neutral-bluish-55','neutral-bluish-60','neutral-bluish-600','neutral-bluish-700','neutral-bluish-75','neutral-bluish-750','neutral-bluish-800','neutral-bluish-850','neutral-bluish-875','neutral-bluish-90','neutral-bluish-900','neutral-bluish-950','red-100','red-400','red-400-a12','red-50','red-500','red-600','red-600-a08','red-900','violet-400','violet-600'],
]

function alphaHex(hex, alpha) {
  const [r, g, b] = toRgb(hex)
  return `rgba(${r},${g},${b},${alpha === 0.08 ? '.08' : '.12'})`
}

function valueFor(mode, name) {
  const [family, suffix] = familyOf(name)
  if (/(?:-a08|-a12)$/.test(suffix)) {
    const base = suffix.replace(/-a(08|12)$/, '')
    const baseName = `${family}-${base}`
    const hex = rampAt(ramps[mode][family], Number(base))
    return alphaHex(hex, suffix.endsWith('a08') ? 0.08 : 0.12)
  }
  let pos = Number(suffix.replace('p', '.5').replace('-delete', ''))
  if (Number.isNaN(pos)) throw new Error(`cannot parse ${name}`)
  const value = rampAt(ramps[mode][family], pos)
  return value.toUpperCase()
}

const tokens = {}
let currentFamily = ''
for (const name of staticNames) {
  const [family] = familyOf(name)
  currentFamily = family
  tokens[`--dsw-static-${name}`] = {
    light: valueFor('light', name),
    dark: valueFor('dark', name),
  }
}
if (Object.keys(tokens).length !== 82) throw new Error(`expected 82 statics, got ${Object.keys(tokens).length}`)

const lines = [
  '/** Generated by scripts/derive-static-tokens.mjs — do not edit by hand. */',
  '/** Miravel-anchored derivations, not official Miravel tokens. Literal sRGB. */',
  'export const STATIC_TOKENS = Object.freeze({',
]
for (const [name, value] of Object.entries(tokens)) {
  lines.push(`  '${name}': { light: '${value.light}', dark: '${value.dark}' },`)
}
lines.push('})', '')
await writeFile(resolve(root, 'src/shared/static-tokens.js'), lines.join('\n'), 'utf8')
console.log(`wrote ${Object.keys(tokens).length} derived static tokens`)
