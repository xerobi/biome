# Architecture

## Package layout

```text
biome-manifest.json   public registry of configs, rules and presets
configs/              layered Biome configurations
rules/                custom GritQL and TypeScript rules
tsconfig/             shared TypeScript configurations
scripts/              repository tooling
tests/                consumer-style integration tests
examples/react-app/   reference layered application
```

## Configuration layers

```text
base ─► recommended ─► strict ─► server          profiles (include their parents)

typescript   react   astro   architecture        add-ons (combine with a profile)
```

List the profile first, then add-ons. Later entries take precedence.

## Application layers

Enforced by `configs/architecture` for projects using `src/<layer>/` and the `@/*` alias.

| Layer            | May import              | May not import                        |
| ---------------- | ----------------------- | ------------------------------------- |
| `domain`         | `domain`                | `application`, `infrastructure`, `ui` |
| `application`    | `domain`                | `infrastructure`, `ui`                |
| `infrastructure` | `domain`, `application` | `ui`                                  |
| `ui`             | `domain`, `application` | `infrastructure`                      |

Wire infrastructure into the UI at a composition root outside these four folders,
such as `src/main.tsx`.

Limit: boundaries match import paths (`@/ui/...`, `../ui/...`). A different alias
or a deeper custom layout needs its own `overrides`.

## Code organization

Import order, applied automatically by `organizeImports`:

1. Bun and Node built-ins
2. React
3. Third-party packages
4. Path aliases
5. Relative paths

Source files are divided into titled sections. This is a convention; Biome does not enforce it.

```ts
// ---------------------------------------------
// Imports
// ---------------------------------------------
```

JSON files carry no dividers, because plain `.json` does not allow comments.
