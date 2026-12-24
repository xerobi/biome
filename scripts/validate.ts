// ---------------------------------------------
// Imports
// ---------------------------------------------

import { existsSync } from 'node:fs'
import { join } from 'node:path'

// ---------------------------------------------
// Types
// ---------------------------------------------

type Manifest = Readonly<{
  configs: readonly Record<string, string>[]
  plugins: Readonly<{
    rules: readonly Record<string, string>[]
    presets: Record<string, readonly string[]>
  }>
}>

// ---------------------------------------------
// Checks
// ---------------------------------------------

const root = join(import.meta.dir, '..')
const manifest = (await Bun.file(join(root, 'biome-manifest.json')).json()) as Manifest

const entries = [...manifest.configs, ...manifest.plugins.rules].flatMap((entry) =>
  Object.entries(entry),
)
const ruleNames = new Set(manifest.plugins.rules.flatMap((rule) => Object.keys(rule)))

const missingFiles = entries
  .filter(([, path]) => !existsSync(join(root, path)))
  .map(([name, path]) => `${name}: missing file ${path}`)

const unknownRules = Object.entries(manifest.plugins.presets).flatMap(([preset, rules]) =>
  rules.filter((rule) => !ruleNames.has(rule)).map((rule) => `${preset}: unknown rule ${rule}`),
)

// ---------------------------------------------
// Report
// ---------------------------------------------

const problems = [...missingFiles, ...unknownRules]

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}

console.info(`Manifest OK: ${entries.length} entries verified.`)
