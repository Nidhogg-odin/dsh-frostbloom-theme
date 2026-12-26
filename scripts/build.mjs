import { build } from 'esbuild'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(root)

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const changelog = { version: pkg.version, items: [] }
const define = {
  __BLOOM_PREVIEW__: '""',
}

mkdirSync('lib', { recursive: true })

await build({
  entryPoints: ['src/client.ts'],
  outfile: 'lib/client.js',
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  charset: 'utf8',
  legalComments: 'none',
  define: {
    ...define,
    __BLOOM_CHANGELOG__: JSON.stringify(changelog),
  },
  banner: {
    js: `/* 霜华 Frostbloom v${pkg.version} — browser half, built from src/client.ts */`,
  },
  logLevel: 'info',
})

await build({
  entryPoints: ['src/index.ts'],
  outfile: 'lib/index.js',
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: ['node20'],
  charset: 'utf8',
  packages: 'external',
  banner: {
    js: `/* 霜华 Frostbloom v${pkg.version} — node half */`,
  },
  logLevel: 'info',
})

console.log(`Frostbloom v${pkg.version} built: lib/client.js + lib/index.js`)
