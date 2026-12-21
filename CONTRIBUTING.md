# Contributing

Thanks for helping improve **镜岚 Miravel × DSH**.

## Development setup

Requirements: Node.js 24 or newer and pnpm 12.8.1 (pinned in `package.json`).

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm checking
pnpm test
```

`pnpm build` regenerates `client.js` from `src/`. Edit `src/`, not the generated bundle.
The theme targets DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0`.

The supported user installation is **Plugins → Add plugin** in DSH with the GitHub
repository address; see the README Install section. Keep the committed `client.js`,
`cordis.patch.yml`, locale files and manifest in sync with the source in every push. Do not
replace GitHub distribution with a local-path or `link:` workflow. A checkout link may be
used only as a disposable development setup for live UI work.

## Design constraints

- Keep theme changes to colour, glass material, wallpaper/background and accessibility.
  Do not introduce global layout, typography, radius, shadow, elevation or focus-ring
  overrides. The single intentional layout change is hiding the generated conversation
  breadcrumb in the top header (`src/shared/chrome.js`).
- Prefer DSH semantic DOM hooks (`data-*`, `role`, `aria-*`) over generated CSS-module
  hashes. New selectors need a note in `src/shared/glass.js` and a regression test.
- Wallpapers are local-only, same-origin uploads. Do not add remote fetches, telemetry or
  base64 storage.
- Keep glass tint/filter driven by `--mvt-glass-tint` / `--mvt-glass-filter`, keep the
  `@supports` gate and `-webkit-` pairing, and extend reduced-transparency, increased
  contrast and forced-colours fallbacks whenever a surface is added.
- Never commit `reports/`, local screenshots, `.env*` secrets, caches or build logs.

## Before opening a pull request

1. Add or update tests under `test/` for token, selector, accessibility or behaviour
   changes.
2. Run `pnpm checking` and `pnpm test`; the working tree should be clean apart from your
   intended changes.
3. Describe the user-visible change and the manual check you performed in the PR. If a
   live DSH window was unavailable, say which checks are still manual.
4. Keep each PR focused; large visual redesigns should start as an issue so the scope and
   contrast impact can be discussed first.

No contributor licence agreement is required; contributions are accepted under the
project's MIT licence. The separately sourced Miravel design-token snapshot has its own
provenance note in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
