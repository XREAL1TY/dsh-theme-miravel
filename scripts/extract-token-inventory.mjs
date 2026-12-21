#!/usr/bin/env node
/**
 * Extract the 264 overridable DSH 0.3.0 tokens from the design inventory CSV.
 * The generated JSON is vendored for check-tokens.mjs so validation does not
 * require the separate design-reference checkout.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sourceArg = process.argv[2] ?? process.env.DSH_TOKEN_INVENTORY
if (!sourceArg) {
  console.error('Usage: node scripts/extract-token-inventory.mjs <token-inventory.csv>')
  console.error('       or set DSH_TOKEN_INVENTORY to the separately sourced inventory CSV.')
  process.exit(2)
}
const source = resolve(sourceArg)
const target = resolve(root, 'src/shared/token-inventory.json')
const raw = await readFile(source, 'utf8')
const lines = raw.trim().split(/\r?\n/)
const rows = lines.slice(1).filter(Boolean).map((line) => {
  const [token, group] = line.split(',')
  return { token, group }
})
if (rows.length !== 264) throw new Error(`expected 264 tokens, got ${rows.length}`)
if (new Set(rows.map(row => row.token)).size !== 264) throw new Error('duplicate token in inventory')
const output = {
  _meta: {
    source: 'DSH 0.3.0 token inventory (colour 256 + gradients 5 + materials 3)',
    extractedAt: '2026-12-19',
    total: rows.length,
  },
  tokens: rows,
}
await mkdir(dirname(target), { recursive: true })
await writeFile(target, `${JSON.stringify(output, null, 2)}\n`, 'utf8')
console.log(`extracted ${rows.length} tokens → src/shared/token-inventory.json`)
