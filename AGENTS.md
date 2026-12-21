# AGENTS.md

Guidance for coding agents working in this repository.

## Project

**镜岚 Miravel × DSH** (`dsh-theme-miravel`) is a visual theme plugin for DeepSeek
Harness. It provides the Aether palette, Prism glass surfaces, local light/dark wallpapers
and accessibility fallbacks. The supported runtime is DSH `>=0.3.0-rc.4 <0.4.0-0`; the
current development baseline is `0.3.0-rc.4`.

The plugin is a theme, not a UI redesign. Change colour, glass material,
background/wallpaper and accessibility only. Typography, radii, shadows, elevation,
focus rings and layout stay DSH-owned. The only intentional layout trims are the generated
conversation-breadcrumb hide and the settings navigation divider; do not add others
without an explicit requirement and tests.

## Setup and checks

Use Node.js 24+ and the pinned `pnpm@12.8.1`.

```sh
pnpm install --frozen-lockfile
pnpm build            # regenerate client.js from src/
pnpm checking         # syntax, token inventory, contrast gates
pnpm test             # node --test test/*.test.mjs
```

Do not run `node --test test/` on Node 24; use the explicit glob or `pnpm test`.
`client.js` is generated. Never edit it by hand: change `src/`, run `pnpm build`, and
commit the regenerated bundle with the source change it belongs to. `index.js` is only the
Host entry shim.

For token or selector changes, also run the relevant script under `scripts/` if you touch
its inputs. Tests under `test/` load the built client bundle, so build before testing.
Run `pnpm checking` and `pnpm test` before considering a change complete.

## Source map

- `src/shared/tokens.js`, `static-tokens.js`, `palette.js`: the 264-token Aether inventory
  as explicit literal `{ light, dark }` pairs. `token-inventory.json` and
  `miravel.tokens.json` are source/provenance data; keep the counts and literals exact.
- `src/shared/glass.js`: glass tints, filters, semantic surface anchors, fallbacks and
  the settings material mapping.
- `src/shared/chrome.js`: the deliberate top-header breadcrumb trim.
- `src/shared/config.js`: the six-field config shape, strict normalization and defaults.
- `src/shared/boot.js`: first-paint style and inline-token boot rows.
- `src/shared/wallpaper.js`, `src/host/wallpaper.js`: wallpaper CSS, validation and storage.
- `src/host.js`, `index.js`, `cordis.patch.yml`: Host schema, injection, exact auth-gated
  wallpaper routes and bundle wiring.
- `src/client/apply.js`: live style/token layer lifecycle and config subscription.
- `src/client/store.js`: optimistic `ThemeController` over DSH `configForms`.
- `src/client/settings/`: the independent `settings.section` page and its page-local,
  `mvt-`-prefixed CSS. Locale copy lives in `locale/en.json` and `locale/zh.json`.
- `scripts/`: build and token/contrast checks. `reports/` is local verification output.
- `docs/DETAIL.md`: implementation invariants and verification history; update it when
  behaviour or architecture changes. `README.md` is the user-facing contract.

## Theme invariants

- Keep all 264 token entries literal in both modes. Do not use `var()` or `color-mix()` as
  a value inside the literal token table; computed CSS aliases belong in glass rules.
- Preserve semantic polarity (for example the HARNESS badge foreground/background pair),
  contrast gates and alpha-composited readability. Re-run `pnpm checking` after token or
  glass edits.
- Prefer DSH semantic hooks (`data-*`, `role`, `aria-*`) over generated CSS-module
  hashes. A new glass selector needs a comment in `src/shared/glass.js` and a regression
  test. Keep tint/filter driven by `--mvt-glass-tint` and `--mvt-glass-filter`, keep the
  `@supports` gate and `-webkit-` pairing, and add reduced-transparency, increased-contrast
  and forced-colours fallbacks whenever a surface is added. Do not add `!important`.
- The master switch is `config.enabled`, strict boolean, default `true`. Turning it off
  must immediately remove Miravel CSS, token overrides and `data-mvt-tier` /
  `data-mvt-solid`, and the Host must emit no Miravel first-paint rows while it is off.
  Keep the settings page and saved config reachable so it can be re-enabled without a
  reload. Any new theme layer must honour `enabled` on both initial paint and live toggles.
  `reset()` restores all six fields, including `enabled: true`.
- All six config fields are read from Host volatile refs by `readConfig`, normalized
  strictly and clamped where numeric. Use `ThemeController.setField` for writes; do not
  hand-edit the user's profile patch or persist values through a private channel.
- Wallpapers are local-only. Keep uploads same-origin, fixed-slot and auth-gated, with
  magic-byte validation and the 20 MiB limit. No remote URLs, telemetry, SVG/GIF or base64
  storage. Never delete user wallpaper files on switch-off, reset failure or uninstall.
- Settings copy is localized in both `locale/en.json` and `locale/zh.json`; keep keys and
  ARIA names in sync. Preserve native controls and readable states while the theme is off.

## Verification and artifacts

- Automated checks do not replace a visual check in DSH for visual changes. Report what was
  checked live and what remains manual; do not claim computed-style or runtime checks that
  were not made.
- If driving the desktop, follow the computer-use rules and restore state you changed.
  Do not edit the installed DSH checkout; this repository is the plugin source.
- Never commit `reports/` (including evidence screenshots), local screenshots, `.env*`,
  credentials, profile data, dependency caches, tarballs, logs or generated editor files.
  `.gitignore` already covers these. Keep publishable files within the package allowlist.
- Check `git status` before finishing. Do not leave unrelated local artifacts staged.

## Distribution

The supported installation path is **Plugins → Add plugin** in DSH using the public GitHub
repository address, not a local directory or `link:` dependency. Keep it a self-contained
Git-installable bundle: commit the regenerated `client.js`, `cordis.patch.yml`, manifest,
locales and `icon.svg`, keep runtime `dependencies` empty (DSH supplies React), and do not
add `prepare`/`install` lifecycle scripts or require a post-checkout build. `pnpm build` is
a contributor command; consumers install the committed artifact through the plugin manager.
When a remote is known, keep `repository`/`homepage` metadata and install copy aligned with
its real URL. Never publish local absolute paths, profile links or private reports.

## Git and commit conventions

Use small, atomic commits: one logical change per commit, with its tests and any
corresponding generated `client.js` update. Do not mix refactors, formatting-only work or
unrelated features into a feature commit.

Commit subjects are **English**, lowercase imperative, and follow
[Conventional Commits](https://www.conventionalcommits.org/) with a scope, for example:

```text
feat(settings): add default-on Miravel master switch
fix(glass): restore original theme when switched off
docs(agents): add repository contribution guidance
test(settings): cover refused switch writes
chore(repo): initialize repository metadata
```

Use `feat` for user-visible capabilities, `fix` for defects, `docs` for documentation,
`test` for test-only work, `refactor` for behaviour-preserving restructuring, `build` for
build/package/dependency changes, and `chore` for maintenance. Keep the existing commit
history clean rather than amending or rewriting commits someone else has published.
