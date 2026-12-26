import { build } from 'esbuild'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
process.chdir(root)

const pkg = JSON.parse(readFileSync('package.json', 'utf8'))

/** 从 CHANGELOG.md 取当前版本的条目，供菜单里的「本版更新」展示。 */
function readCurrentChangelog(version) {
  const source = readFileSync('CHANGELOG.md', 'utf8')
  const sections = source.split(/^## /m).slice(1)
  const section = sections.find((s) => s.split(/\s/, 1)[0] === version)
  const items = []
  if (!section) return { version, items }
  let kind = 'other'
  for (const line of section.split(/\r?\n/)) {
    const heading = line.match(/^###\s+(.+?)\s*$/)
    if (heading) {
      const title = heading[1]
      kind = /新增|添加/.test(title) ? 'feat' : /修复|修正|解决/.test(title) ? 'fix' : /回退/.test(title) ? 'revert' : 'other'
      continue
    }
    const bullet = line.match(/^-\s+(.+?)\s*$/)
    if (!bullet || items.length >= 8) continue
    const text = bullet[1]
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/\*\*([^*]+)\*\*/g, '$1')
      .replace(/`([^`]+)`/g, '$1')
      .trim()
    if (text) items.push({ kind, text })
  }
  return { version, items }
}
const changelog = readCurrentChangelog(pkg.version)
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
