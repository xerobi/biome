// ---------------------------------------------
// Imports
// ---------------------------------------------

import { afterAll, describe, expect, test } from 'bun:test'
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

// ---------------------------------------------
// Harness
// ---------------------------------------------

const root = join(import.meta.dir, '..')
const biome = join(root, 'node_modules/@biomejs/biome/bin/biome')
const created: string[] = []

type Project = Readonly<{
  configs: readonly string[]
  files: Record<string, string>
  preset?: string
}>

/** Copies only the published files, the same layout a registry install produces. */
function install(dir: string): void {
  const target = join(dir, 'node_modules/@xerobi/biome')
  mkdirSync(target, { recursive: true })

  for (const entry of ['package.json', 'biome-manifest.json', 'configs', 'rules', 'tsconfig']) {
    cpSync(join(root, entry), join(target, entry), { recursive: true })
  }
}

/** Builds a throwaway consumer project and lints it with the packaged configs. */
function lint({ configs, files, preset }: Project): string {
  const dir = mkdtempSync(join(tmpdir(), 'xerobi-'))
  created.push(dir)

  install(dir)

  writeFileSync(join(dir, 'package.json'), '{ "name": "consumer", "private": true }')
  writeFileSync(
    join(dir, 'biome.json'),
    JSON.stringify({
      root: true,
      extends: configs.map((name) => `@xerobi/biome/configs/${name}`),
      plugins: preset ? [`@xerobi/biome/presets/${preset}`] : [],
    }),
  )

  for (const [path, source] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), source)
  }

  const result = Bun.spawnSync([process.execPath, biome, 'lint', '--max-diagnostics=100', '.'], {
    cwd: dir,
  })
  return `${result.stdout.toString()}${result.stderr.toString()}`
}

afterAll(() => {
  for (const dir of created) {
    rmSync(dir, { recursive: true, force: true })
  }
})

// ---------------------------------------------
// Configurations
// ---------------------------------------------

describe('configurations', () => {
  const names = [
    'base',
    'recommended',
    'strict',
    'typescript',
    'react',
    'astro',
    'server',
    'architecture',
  ]

  test.each(names)('%s resolves without errors or deprecations', (name) => {
    const output = lint({ configs: [name], files: { 'a.ts': 'export const a = 1\n' } })

    expect(output).not.toContain('DEPRECATED')
    expect(output).not.toContain('Failed to resolve')
    expect(output).not.toContain('configuration resulted in errors')
  })

  test('server inherits strict rules through chained extends', () => {
    const output = lint({
      configs: ['server'],
      files: { 'a.ts': 'export const f = (x: string | null) => x!.length\n' },
    })

    expect(output).toContain('noNonNullAssertion')
  })

  test('react reports a conditional hook', () => {
    const source =
      "import { useState } from 'react'\nexport function A({ on }: { on: boolean }) {\n  if (on) {\n    useState(0)\n  }\n  return null\n}\n"
    const output = lint({ configs: ['recommended', 'react'], files: { 'A.tsx': source } })

    expect(output).toContain('useHookAtTopLevel')
  })
})

// ---------------------------------------------
// Architecture
// ---------------------------------------------

describe('architecture boundaries', () => {
  const files = {
    'src/ui/view.ts': 'export const view = 1\n',
    'src/domain/model.ts': "import { view } from '../ui/view'\nexport const model = view\n",
    'src/application/use.ts': "import { view } from '@/ui/view'\nexport const use = view\n",
  }

  test('rejects imports that point outward', () => {
    const output = lint({ configs: ['recommended', 'architecture'], files })

    expect(output).toContain('domain is the core layer')
    expect(output).toContain('application may depend only on domain')
  })

  test('accepts the layered React example', () => {
    const dir = mkdtempSync(join(tmpdir(), 'xerobi-example-'))
    created.push(dir)
    cpSync(join(root, 'examples/react-app/src'), join(dir, 'src'), { recursive: true })
    install(dir)
    cpSync(join(root, 'examples/react-app/biome.example.json'), join(dir, 'biome.json'))
    const pkg = { name: 'app', dependencies: { react: '*' } }
    writeFileSync(join(dir, 'package.json'), `${JSON.stringify(pkg, null, 2)}\n`)

    const result = Bun.spawnSync(
      [process.execPath, biome, 'check', '.', '--files-ignore-unknown=true'],
      { cwd: dir },
    )

    expect(`${result.stdout}${result.stderr}`).not.toContain('lint/')
    expect(result.exitCode).toBe(0)
  })
})

// ---------------------------------------------
// Plugins
// ---------------------------------------------

describe('plugin rules', () => {
  const run = (source: string) =>
    lint({ configs: ['base'], preset: 'strict', files: { 'a.ts': source } })

  test('noObjectAssign reports object creation', () => {
    expect(run('export const a = Object.assign({}, {})\n')).toContain('Prefer object spread')
  })

  test('noObjectAssign allows mutating a target', () => {
    const source = 'export const f = (t: object) => Object.assign(t, { a: 1 })\n'

    expect(run(source)).not.toContain('Prefer object spread')
  })

  test('noConsoleLog reports console.log', () => {
    expect(run("console.log('a', 'b')\n")).toContain('Avoid console.log()')
  })

  test('noEval reports member access forms', () => {
    const output = lint({
      configs: ['base'],
      preset: 'security',
      files: { 'a.ts': "window.eval('1')\n" },
    })

    expect(output).toContain('Avoid eval()')
  })
})
