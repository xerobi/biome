#!/usr/bin/env node
// ---------------------------------------------
// Imports
// ---------------------------------------------

import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

// ---------------------------------------------
// Scripts
// ---------------------------------------------

const scripts = {
  check: 'biome check .',
  fix: 'biome check --write .',
  'lint:plugins': 'biome lint --only=plugin .',
}

// ---------------------------------------------
// Init
// ---------------------------------------------

const extendsEntry = '@xerobi/biome/configs/recommended'
const pluginEntry = '@xerobi/biome/presets/recommended'

/** Writes JSON, keeping the indentation of the file it replaces. */
function writeJson(path, value, source = '') {
  const indent = source.match(/^[ \t]+/m)?.[0] ?? 2
  writeFileSync(path, `${JSON.stringify(value, null, indent)}\n`)
}

/** Adds missing scripts to package.json. Existing scripts are never changed. */
function addScripts(project) {
  const path = join(project, 'package.json')
  const source = readFileSync(path, 'utf8')
  const pkg = JSON.parse(source)
  const added = Object.keys(scripts).filter((name) => !pkg.scripts?.[name])

  if (added.length === 0) {
    console.info('@xerobi/biome: no scripts to add.')
    return
  }

  pkg.scripts ??= {}
  for (const name of added) {
    pkg.scripts[name] = scripts[name]
  }

  writeJson(path, pkg, source)
  console.info(`@xerobi/biome: added scripts ${added.join(', ')}.`)
}

/** Creates biome.json, or adds the Xerobi entries while keeping the project's own settings. */
function configureBiome(project) {
  const existing = ['biome.json', 'biome.jsonc', '.biome.json', '.biome.jsonc']
    .map((name) => join(project, name))
    .find((file) => existsSync(file))

  if (!existing) {
    writeJson(join(project, 'biome.json'), {
      $schema: 'https://biomejs.dev/schemas/2.6.12/schema.json',
      extends: [extendsEntry],
      plugins: [pluginEntry],
    })
    console.info('@xerobi/biome: created biome.json.')
    return
  }

  const source = readFileSync(existing, 'utf8')
  let config
  try {
    config = JSON.parse(source)
  } catch {
    config = undefined
  }

  // Comments would be lost on rewrite, and "//" marks a nested monorepo config.
  if (!config || typeof config.extends === 'string') {
    console.warn(
      `@xerobi/biome: left ${existing} unchanged. Add "${extendsEntry}" to extends and "${pluginEntry}" to plugins yourself.`,
    )
    return
  }

  const usesXerobi = (entry, kind) =>
    typeof entry === 'string' && entry.startsWith(`@xerobi/biome/${kind}`)
  const current = config.extends ?? []
  const plugins = config.plugins ?? []
  const needsExtends = !current.some((entry) => usesXerobi(entry, 'configs/'))
  // Any Xerobi plugin entry means the project has already made its choice.
  const needsPlugin = !plugins.some((entry) => usesXerobi(entry, ''))

  if (!needsExtends && !needsPlugin) {
    console.info('@xerobi/biome: Biome is already configured.')
    return
  }

  if (needsExtends) {
    config.extends = [extendsEntry, ...current]
  }
  if (needsPlugin) {
    config.plugins = [...plugins, pluginEntry]
  }

  writeJson(existing, config, source)
  console.info(`@xerobi/biome: updated ${existing}.`)
}

function init() {
  const isPostinstall = process.env.npm_lifecycle_event === 'postinstall'
  const project = isPostinstall ? process.env.INIT_CWD : process.cwd()
  const own = resolve(dirname(fileURLToPath(import.meta.url)), '..')

  // Skip when this repository installs its own dependencies.
  if (!project || resolve(project) === own) {
    return
  }

  addScripts(project)
  configureBiome(project)
}

try {
  init()
} catch (error) {
  // Never fail an install because of this convenience step.
  console.warn(`@xerobi/biome: setup incomplete (${error.message}).`)
}
