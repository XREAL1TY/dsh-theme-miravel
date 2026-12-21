#!/usr/bin/env node
/**
 * Vendor the read-only Miravel v1.5.0 token source into this bundle.
 *
 * The upstream checkout is a design reference, never a runtime dependency.
 * This script copies only the token JSON and pins the upstream digest so a
 * future sync cannot silently change the palette.
 */
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const sourceArg = process.argv[2] ?? process.env.MIRAVEL_SOURCE
if (!sourceArg) {
  console.error('Usage: node scripts/sync-miravel-source.mjs <miravel.tokens.json>')
  console.error('       or set MIRAVEL_SOURCE to the separately sourced token file.')
  process.exit(2)
}
const source = resolve(sourceArg)
const target = resolve(root, 'src/shared/miravel.tokens.json')
const expectedVersion = '1.5.0'

const raw = await readFile(source)
const sourceSha256 = createHash('sha256').update(raw).digest('hex')
const parsed = JSON.parse(raw.toString('utf8'))
if (parsed?.$metadata?.version !== expectedVersion) {
  throw new Error(`Miravel source must be v${expectedVersion}, got ${String(parsed?.$metadata?.version)}`)
}

parsed._vendor = {
  name: 'Miravel Design System',
  version: expectedVersion,
  upstreamPath: 'tokens/miravel.tokens.json (external design reference)',
  sourceSha256,
  vendoredAt: '2026-12-19',
  scope: 'Prism / Aether only; colour, glass, background and accessibility reference. Geometry is not extracted.',
  note: 'Design-token source snapshot, vendored read-only. Runtime never reads the upstream checkout.',
}

await mkdir(dirname(target), { recursive: true })
await writeFile(target, `${JSON.stringify(parsed, null, 2)}\n`, 'utf8')
console.log(`vendored Miravel v${expectedVersion} → src/shared/miravel.tokens.json`)
console.log(`source sha256 ${sourceSha256}`)
