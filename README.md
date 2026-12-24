# @xerobi/biome

Shared Biome configurations and custom lint rules for Xerobi projects.

> **Compatibility:** Biome `>=2.6.0`. JavaScript plugins are currently in Biome's
> Developer Preview and may change in patch releases. Pin Biome versions in CI
> until the JavaScript plugin API stabilizes.

## What's included

### Configurations

| Export | Purpose |
| --- | --- |
| `@xerobi/biome/configs/base` | Formatting, recommended lint rules, import organization |
| `@xerobi/biome/configs/recommended` | Default Xerobi conventions |
| `@xerobi/biome/configs/strict` | Stronger lint rules and TypeScript conventions |
| `@xerobi/biome/configs/react` | React-oriented extension |
| `@xerobi/biome/configs/astro` | Astro-oriented extension |
| `@xerobi/biome/configs/server` | Server-oriented strict extension |

### Plugin presets

| Export | Rules |
| --- | --- |
| `@xerobi/biome/presets/recommended` | `noConsoleLog`, `noDebugger`, `noObjectAssign` |
| `@xerobi/biome/presets/strict` | Recommended rules plus `noEval` |
| `@xerobi/biome/presets/security` | `noConsoleLog`, `noEval` |

Individual rules can be enabled with:

- `@xerobi/biome/noConsoleLog`
- `@xerobi/biome/noDebugger`
- `@xerobi/biome/noEval`
- `@xerobi/biome/noObjectAssign`

## Install

```sh
bun add -D @biomejs/biome @xerobi/biome
```

Use a Biome version that satisfies the package peer dependency (`>=2.6.0`).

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
  "extends": ["@xerobi/biome/configs/strict"],
  "plugins": ["@xerobi/biome/presets/strict"]
}
```

The configuration and plugin preset are separate on purpose:
- `extends` loads formatter, built-in lint, and assist settings.
- `plugins` enables Xerobi's custom plugin rules.

## Run

```sh
bunx biome check .
bunx biome lint --only=plugin .
bunx biome inspect plugins
```

## Development

```sh
bun install
bun run check
bun run lint:plugins
```

Use the plugin-only lint command to isolate custom plugin diagnostics. Add fixtures for
each new rule before enabling it in a preset.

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
console.log("debug");
```

Check the exact plugin rule name in diagnostics before suppressing.

## Publishing

This package uses Biome's package manifest format (`biome-manifest.json`).
Biome v2.6+ resolves package configurations and plugin rules from installed packages.

Before publishing:

1. Run `bun install`.
2. Run `bun run check`.
3. Run `bun run lint:plugins`.
4. Test the package from a clean consumer fixture.
5. Publish using the Xerobi registry configuration.

```sh
npm publish
```

## License

MIT
