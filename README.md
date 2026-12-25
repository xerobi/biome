# @xerobi/biome

Shared Biome configurations and custom lint rules by [Xerobi Labs](https://xerobi.com).

> **Compatibility:** Biome `>=2.6.12`. JavaScript plugins are currently in Biome's
> Developer Preview and may change in patch releases. Pin Biome versions in CI
> until the JavaScript plugin API stabilizes.

## What's included

### Configurations

All are exported as `@xerobi/biome/configs/<name>`.

| Name           | Type    | Purpose                                                   |
| -------------- | ------- | --------------------------------------------------------- |
| `base`         | profile | Formatting, import groups, Biome's recommended rules      |
| `recommended`  | profile | Default Xerobi conventions                                |
| `strict`       | profile | Complexity limits and stronger rules                      |
| `server`       | profile | `strict` plus server rules                                |
| `typescript`   | add-on  | TypeScript conventions and promise checks (nursery rules) |
| `react`        | add-on  | Hooks, components, accessibility                          |
| `astro`        | add-on  | Relaxes false positives in `.astro` files                 |
| `architecture` | add-on  | Import cycles and layer boundaries                        |

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for how they compose.

### TypeScript

```json
{ "extends": "@xerobi/biome/tsconfig/react.json" }
```

Also available: `tsconfig/base.json` and `tsconfig/server.json` (needs `@types/bun`).

### Plugin presets

| Export                              | Rules                                                                   |
| ----------------------------------- | ----------------------------------------------------------------------- |
| `@xerobi/biome/presets/recommended` | `noConsoleLog`, `noObjectAssign`                                        |
| `@xerobi/biome/presets/strict`      | Same rules as recommended (`eval` and `debugger` use Biome's built-ins) |
| `@xerobi/biome/presets/security`    | `noConsoleLog`, `noEval`                                                |

Individual rules can be enabled with:

- `@xerobi/biome/noConsoleLog`
- `@xerobi/biome/noDebugger`
- `@xerobi/biome/noEval`
- `@xerobi/biome/noObjectAssign`
- `@xerobi/biome/useImportDivider` (adds a divider comment after imports; not part of any preset)

## Install

```sh
bun add -D @biomejs/biome @xerobi/biome
```

Use a Biome version that satisfies the package peer dependency (`>=2.6.12`).

Set up `biome.json` and the `check`, `fix` and `lint:plugins` scripts:

```sh
bunx xerobi-biome
```

Existing scripts and settings are kept. To run this on install, add
`"trustedDependencies": ["@xerobi/biome"]` to your `package.json` before installing.

## Configure

Create or update `biome.json`:

```json
{
  "$schema": "https://biomejs.dev/schemas/2.6.12/schema.json",
  "extends": ["@xerobi/biome/configs/recommended"],
  "plugins": ["@xerobi/biome/presets/recommended"]
}
```

For stricter checks:

```json
{
  "$schema": "https://biomejs.dev/schemas/2.6.12/schema.json",
  "extends": [
    "@xerobi/biome/configs/strict",
    "@xerobi/biome/configs/typescript",
    "@xerobi/biome/configs/react",
    "@xerobi/biome/configs/architecture"
  ],
  "plugins": ["@xerobi/biome/presets/strict"]
}
```

The configuration and plugin preset are separate on purpose:

- `extends` loads formatter, built-in lint, and assist settings.
- `plugins` enables Xerobi's custom plugin rules.

## Copyright headers

```sh
bunx xerobi-headers --check  # list files without a header
bunx xerobi-headers          # add the missing headers
```

Run it from the root of a Git repository. JSON, Markdown, HTML and binary files are never changed.

## Run

```sh
bunx biome check .
bunx biome lint --only=plugin .
bunx biome inspect plugins
```

## Development

```sh
bun install
bun run fix       # format, sort imports, apply safe fixes
bun run verify    # check, typecheck, validate manifest, test
```

Add a test in `tests/` for each new rule before enabling it in a preset.

## Rule design policy

- Prefer built-in Biome rules over custom rules when an equivalent exists.
- Prefer GritQL for syntax-pattern rules that do not need semantic information.
- Use JavaScript plugins only when syntax-tree or semantic APIs are required.
- Keep rules deterministic, fast, and narrowly scoped.
- Document false positives and suppression guidance.
- Treat security rules as guardrails, not as a replacement for code review or security testing.

## Suppressions

Biome plugin diagnostics can be suppressed with a targeted suppression comment. For example:

```ts
// biome-ignore lint/plugin/noConsoleLog: temporary local diagnostic
console.log('debug')
```

Check the exact plugin rule name in diagnostics before suppressing.

## Releasing

1. Bump the version (choose one):

   ```sh
   npm version patch   # or minor / major
   ```

   or manually update `version` in `package.json`.

2. Push the commit **and** the tag:

   ```sh
   git push --follow-tags
   ```

3. Create the GitHub Release:

   ```sh
   gh release create v0.3.0 --generate-notes
   ```

   (replace `v0.3.0` with the actual version)

   npm version patch && git push --follow-tags && gh release create "v$(node -p "require('./package.json').version")" --generate-notes

4. The `Publish` workflow will then publish the package to both:
   - **npm** using trusted publishing (OIDC) with provenance
   - **GitHub Packages** using the GitHub Packages registry

## License

Built by [Xerobi Labs](https://xerobi.com).

MIT
