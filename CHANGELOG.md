# Changelog

## 0.2.0

### Breaking

- `configs/react` and `configs/astro` are now add-ons. Use them after a profile:
  `["@xerobi/biome/configs/recommended", "@xerobi/biome/configs/react"]`.
- The peer dependency is now `@biomejs/biome >=2.6.12 <3`.
- Imports are now grouped with blank lines, so the first `check --write` reorders files.
- `recommended` and `strict` are stricter than before.

### Added

- `typescript` and `architecture` configs, shared tsconfigs, a layered React example.
- Integration tests, manifest validation, CI, editor settings.

### Fixed

- Replaced the deprecated `linter.rules.recommended` with `preset`.
- `noObjectAssign` no longer reports mutation of an existing target.
- `noEval` now reports `window.eval` and `globalThis.eval`.
- Presets no longer duplicate the built-in `noDebugger` and `noGlobalEval` diagnostics.
- `bun run check` no longer fails on the repository's own example configs.
