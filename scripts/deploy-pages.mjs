import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist-pages')
const BASE = '/maya-syamya/'

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit', shell: true })
  if (result.status !== 0) process.exit(result.status ?? 1)
}

function rewrite(file) {
  const text = fs.readFileSync(file, 'utf8')
  const next = text
    .replaceAll('"/assets/', `"${BASE}assets/`)
    .replaceAll("'/assets/", `'${BASE}assets/`)
    .replaceAll('`/assets/', `\`${BASE}assets/`)
    .replaceAll('url(/assets/', `url(${BASE}assets/`)
    .replaceAll('url(/assets/', `url(${BASE}assets/`)
    .replaceAll("url('/assets/", `url('${BASE}assets/`)
    .replaceAll('url("/assets/', `url("${BASE}assets/`)
  if (next !== text) fs.writeFileSync(file, next)
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(html|js|css)$/.test(entry.name)) rewrite(full)
  }
}

run('npx', ['tsc', '-b'])
run('npx', ['vite', 'build', '--base', BASE, '--outDir', 'dist-pages'])
walk(dist)
fs.copyFileSync(path.join(dist, 'index.html'), path.join(dist, '404.html'))
fs.writeFileSync(path.join(dist, '.nojekyll'), '')
console.log('Pages build ready:', dist)
