#!/usr/bin/env node
// ---------------------------------------------
// Imports
// ---------------------------------------------

import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, extname } from 'node:path'
import process from 'node:process'

// ---------------------------------------------
// Supported files
// ---------------------------------------------

const line = (prefix) => (rows) => rows.map((row) => `${prefix} ${row}`)
const block = (rows) => ['/*', ...rows.map((row) => ` * ${row}`), ' */']

// Only listed types are touched, so JSON, Markdown, images and unknown files are never changed.
const styles = {
  ...Object.fromEntries(
    ['.ts', '.tsx', '.mts', '.cts', '.js', '.jsx', '.mjs', '.cjs', '.scss', '.grit'].map((ext) => [
      ext,
      line('//'),
    ]),
  ),
  '.css': block,
  '.yml': line('#'),
  '.yaml': line('#'),
  '.toml': line('#'),
  '.sh': line('#'),
}

const ignored =
  /(^|\/)(node_modules|dist|build|vendor)\/|\.(min|gen|generated)\.|(^|\/)pnpm-lock\.yaml$|\.d\.ts$/

// ---------------------------------------------
// Header
// ---------------------------------------------

/** Runs Git and returns its trimmed output, or '' when the command fails. */
function git(...args) {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return ''
  }
}

/** The author of the file's first commit, or the current Git user for an uncommitted file. */
function authorOf(file) {
  const history = git('log', '--follow', '--format=%aN', '--', file)
  return history.split('\n').at(-1) || git('config', 'user.name')
}

/** Adds the SPDX line only when package.json declares an open license. */
function headerRows() {
  const rows = [`Copyright (c) ${new Date().getFullYear()} Xerobi Labs (https://xerobi.com)`]
  const license = existsSync('package.json')
    ? JSON.parse(readFileSync('package.json', 'utf8')).license
    : undefined

  if (license && license !== 'UNLICENSED' && !license.startsWith('SEE ')) {
    rows.push(`SPDX-License-Identifier: ${license}`)
  }
  return rows
}

/** Returns the new content, or undefined when the file should stay as it is. */
function withHeader(source, format, rows) {
  const head = source.split('\n', 10).join('\n')
  if (!source.trim() || /copyright|SPDX-License-Identifier|@generated/i.test(head)) {
    return
  }

  const eol = source.includes('\r\n') ? '\r\n' : '\n'
  // A byte order mark, shebang or CSS charset must stay first.
  const [prefix] = source.match(/^\uFEFF?(#!.*\r?\n|@charset [^;]+;\r?\n?)?/)
  const rest = source.slice(prefix.length)
  const gap = /^\r?\n/.test(rest) ? eol : eol + eol
  return `${prefix}${format(rows).join(eol)}${gap}${rest}`
}

// ---------------------------------------------
// Run
// ---------------------------------------------

const check = process.argv.includes('--check')
const rows = headerRows()
// Tracked and new files, leaving out everything in .gitignore.
const files = execFileSync(
  'git',
  ['ls-files', '-z', '--cached', '--others', '--exclude-standard'],
  {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  },
)
  .split('\0')
  .filter(Boolean)

let count = 0
for (const file of files) {
  const format = styles[extname(basename(file))]
  if (!format || ignored.test(file) || !existsSync(file) || !lstatSync(file).isFile()) {
    continue
  }

  const author = authorOf(file)
  const fileRows = author ? [...rows, `Author: ${author}`] : rows
  const next = withHeader(readFileSync(file, 'utf8'), format, fileRows)
  if (next === undefined) {
    continue
  }

  count += 1
  if (!check) {
    writeFileSync(file, next)
  }
  console.info(`${check ? 'missing header' : 'added header'}: ${file}`)
}

console.info(`${count} file(s) ${check ? 'need a header' : 'updated'}.`)
process.exitCode = check && count > 0 ? 1 : 0
