#!/usr/bin/env node
/**
 * Bundle src/client/* into one DSH ModuleLoader artifact.
 *
 * React and JSX runtime stay external: the browser module table supplies
 * them, and we never import a Harness Client package as a value. CSS Modules
 * are inlined as text by a tiny esbuild plugin so client.js remains the only
 * browser artifact.
 */
import { build } from 'esbuild'
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const outfile = resolve(root, 'client.js')
const packageName = 'dsh-theme-miravel'

const cssTextPlugin = {
  name: 'mvt-css-as-text',
  setup(builder) {
    builder.onLoad({ filter: /\.module\.css$/ }, async (args) => {
      const text = await readFile(args.path, 'utf8')
      return { contents: `export default ${JSON.stringify(text)};`, loader: 'js' }
    })
  },
}

const result = await build({
  absWorkingDir: root,
  entryPoints: [resolve(root, 'src/client/index.js')],
  outfile,
  bundle: true,
  write: false,
  format: 'iife',
  globalName: '__MVT_PLUGIN__',
  platform: 'browser',
  target: ['chrome120', 'safari17'],
  jsx: 'automatic',
  external: ['react', 'react/jsx-runtime'],
  plugins: [cssTextPlugin],
  define: { 'process.env.NODE_ENV': '"production"' },
  banner: {
    js: `window.__ModuleLoader__.load({ id: ${JSON.stringify(packageName)}, factory(require) {`,
  },
  footer: {
    js: 'return __MVT_PLUGIN__;\n} });',
  },
  legalComments: 'inline',
  logLevel: 'warning',
})

if (result.errors.length > 0) {
  for (const error of result.errors) console.error(error)
  process.exit(1)
}
const output = result.outputFiles?.[0]
if (output === undefined) throw new Error('esbuild produced no client artifact')
const text = output.text
if (!text.includes(`window.__ModuleLoader__.load`)) throw new Error('module loader wrapper missing')
await writeFile(outfile, text, 'utf8')
console.log(`built client.js (${Buffer.byteLength(text)} bytes)`)
