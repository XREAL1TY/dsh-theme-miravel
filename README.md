# 镜岚 Miravel × DSH

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Miravel Prism · Aether** colour, Prism glass and local wallpapers for **DeepSeek Harness
0.3.x**. 为 DeepSeek Harness 带来镜岚 Miravel 的 Prism 冷靛色、液态玻璃与本地壁纸。

The plugin is a visual theme. It changes colour, glass tint/filter, backgrounds and
accessibility behaviour only; DSH typography, radii, shadows, elevation, focus rings and
layout stay untouched. The only deliberate layout trim is hiding the generated conversation
breadcrumb in the top header.

## Highlights

- **Default-on master switch** — **Settings → 镜岚 Miravel** now starts with
  `dsh-theme-miravel` switched on. Turning it off immediately removes the theme's
  stylesheet, token override, first-paint rows and tier/accessibility attributes so the
  original DSH appearance returns without a reload. Glass tier, wallpapers, blur/wash and
  uploaded files stay saved for the next enable.
- **Aether palette** — 264 token overrides (256 colours, 5 gradients, 3 materials), each an
  explicit literal `{light, dark}` pair. Ordinary content surfaces stay opaque.
- **Two glass tiers** — `Regular` (default) and `Clear`. Prism glass covers the composer
  card, expanded right Sidebar, modal dialogs, the `dsh-cost-meter` sidebar card, user
  message bubbles, edited/presented file cards, the right session-context panel, the top
  header/menu bar, DSH settings cards, fields and neutral controls, and DSH's shared menu
  material. Menus, settings cards, fields and neutral controls follow the selected tier.
  On macOS the opaque native-vibrancy backing behind DSH menus is removed so the glass
  visibly blurs the page behind the menu.
- **One settings surface** — inside Settings, native and plugin cards, theme tiles,
  selectors, compact actions and active navigation use translucent tints layered on the
  dialog glass instead of opaque neutral boxes. A single quiet vertical rule separates
  the navigation column from the content. Primary buttons, switches and active tabs keep
  their solid accent colour so actions and state remain clear; reduced-transparency,
  increased-contrast and forced-colours modes return opaque settings materials.
- **Cost-meter settings polish** — when the optional `dsh-cost-meter` plugin is installed,
  its Cost settings page lets the dialog's frosted backdrop show through instead of
  repainting an opaque inner slab. Its cards, notice, compact buttons and enlarged display
  preview join the same translucent settings material, while amounts and tables remain
  readable.
- **Header trim** — hides the auto-generated conversation title in the top header while
  keeping the conversation, its history entry and its saved title.
- **Aurora or your own wallpaper** — Aurora is built in; upload one local image for light
  and one for dark mode. Wallpaper is painted only in the conversation body
  (`[data-conversation-content]`) and the expanded right Sidebar. Images are contained and
  centred, with a same-image blurred extension filling the rest. A collapsed right Sidebar
  paints nothing.
- **Bespoke settings page** — **Settings → 镜岚 Miravel** (English: **Miravel**) with the
  `dsh-theme-miravel` master switch, glass tier, light/dark wallpaper upload or removal,
  main-image blur, reading veil and restore defaults.
- **Readable glass** — body ink and muted labels pass the theme's contrast gates on both
  tiers, both colour schemes and a worst-case custom wallpaper. Aurora is contrast-sampled
  and carries a fixed in-region wash.
- **Local-first and accessible** — no telemetry, remote URLs or base64 storage. Uploads stay
  on disk and are served only by fixed, authentication-gated same-origin routes.
  `prefers-reduced-transparency`, `prefers-contrast: more` and `forced-colors` remove blur
  and fall back to solid Miravel surfaces.

## Requirements and compatibility

- DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0` (the theme is tested on DSH 0.3.0-rc.4).
- Building and testing from source need **Node.js 24+** and **pnpm 12.8.1** (pinned in
  `package.json`). Runtime installation consumes the committed `client.js` bundle.

DSH plugins use internal client APIs and presentation hooks; a later DSH release may need
selector or token updates. Please include your DSH version and platform in bug reports.

## Install from GitHub

Install through DeepSeek Harness's own plugin system. No clone into the profile, manual
link, npm publication or pre-install build is required: the repository commits the built
`client.js` and bundle metadata that the plugin manager consumes.

1. Push this repository to GitHub. Keep the committed `client.js`, `cordis.patch.yml`,
   `package.json`, `index.js`, `locale/`, `icon.svg` and `docs/` together; they are part of
   the installable package.
2. In DeepSeek Harness open **Plugins → Add plugin** (Chinese UI: **插件 → 添加插件**).
3. Enter the GitHub repository address, replacing `<owner>` with the GitHub account:

   ```text
   https://github.com/<owner>/dsh-theme-miravel
   ```

   The `author`/`org` shorthand `github:<owner>/dsh-theme-miravel` is also accepted. The
   default branch is used unless a revision is appended. To pin a reproducible revision:

   ```text
   https://github.com/<owner>/dsh-theme-miravel#<full-40-character-commit-sha>
   ```

4. Choose **Install** (**安装**) and confirm. DSH's plugin manager fetches the repository,
   validates the bundle declaration and compatibility range, installs it as a profile
   dependency and enables it automatically. Do not add a local path for a normal install.
   If an older development copy is already installed, remove it in **Plugins** first;
   otherwise the plugin manager reports that `dsh-theme-miravel` is already installed.
5. If DSH asks to reload or restart, do so. Do not enable a second theme that also calls
   `overrideTokens`.
6. Open **Settings → 镜岚 Miravel** to use the default-on `dsh-theme-miravel` switch, choose
   the glass tier, and set wallpaper and blur/wash.

This is a GitHub-distributed DSH bundle, not a published npm package. The only supported
user install path is the GitHub address above through DSH's plugin manager; local
directory installation is for plugin development only.

## Configuration

All six fields live in the profile entry `dsh-theme-miravel` and are volatile:

| Field | Values | Default |
| --- | --- | --- |
| `enabled` | boolean | `true` |
| `glassTier` | `regular` / `clear` | `regular` |
| `wallpaperLight` | `''` (Aurora) / `upload` | `''` |
| `wallpaperDark` | `''` (Aurora) / `upload` | `''` |
| `wallpaperBlur` | integer 0–80 px | `32` |
| `wallpaperWash` | integer 0–90 % | `86` |

Use the settings page rather than editing the profile by hand. `enabled` accepts only a
real boolean; invalid enum values are rejected; numbers outside their range are clamped by
the UI and normalised by the theme. The default reading veil is 86%; values below 86 warn
that text contrast may fall below WCAG AA. **Restore defaults** also turns the theme back
on. Turning the master switch off is optimistic and immediate; a refused save rolls back
to the saved state and turns the theme on again.

## Privacy and local files

- Wallpapers are written only to `$DSH_HOME/dsh-theme-miravel/` (fallback
  `~/.dsh/dsh-theme-miravel/`): `wallpaper-light.<ext>`, `wallpaper-dark.<ext>` and an
  optional `meta.json`.
- PNG, JPEG, WebP and AVIF are accepted by magic bytes up to 20 MiB. SVG, GIF, HTML, remote
  URLs and path-like slot names are refused. The browser receives images only through the
  fixed same-origin routes under `/dsh-theme-miravel/wallpaper`; `?slot=` selects one of the
  two fixed files, never a filesystem path.
- POST and DELETE require the authenticated WebServer peer and reject cross-origin /
  cross-site browser requests. Removing a slot from Settings deletes its local file and
  returns that slot to Aurora. Uninstalling the plugin leaves uploaded files behind; delete
  the data directory to remove them.
- Disabling the **plugin** removes its stylesheet, variables, tokens, tier attribute and
  wallpaper routes. The in-page `dsh-theme-miravel` master switch is lighter: it removes
  the theme override and stylesheet immediately, keeps this settings page and its
  authenticated routes alive so the switch can turn the theme back on, and never deletes
  uploaded files. A reload while switched off emits no Miravel first-paint rows and keeps
  the original DSH theme.

## Development

```sh
pnpm install --frozen-lockfile
pnpm build              # regenerate client.js from src/
pnpm checking           # syntax, token inventory, contrast gates
pnpm test               # node --test test/*.test.mjs
```

The checks write machine-readable and narrative reports under `reports/`; that directory is
local verification output and is intentionally git-ignored, as are dependencies, caches,
`.env*` files and editor/OS clutter. `client.js` is generated but kept in source control so
GitHub installs require no build step or install-time script approval.

- [docs/DETAIL.md](docs/DETAIL.md) describes the architecture, token/glass layers, routes and
  verification boundary.
- [test/](test/) contains the Node-based unit/integration suite, including CSS contract tests
  for every glass surface and its accessibility fallbacks.
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) records provenance and licence status for
  the separately sourced Miravel design tokens.
- See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request, and
  [SECURITY.md](SECURITY.md) for private vulnerability reporting.

Design constraints for contributors: keep changes to colour, glass, background and
accessibility; prefer semantic DSH DOM hooks over generated class hashes; keep `--mvt-*`
glass variables and every fallback in sync when adding a surface.

## License

Original `dsh-theme-miravel` code and documentation are released under the
[MIT License](LICENSE) © 2026 dsh-theme-miravel contributors.

**Scope note:** the vendored Miravel v1.5.0 design-token snapshot under
`src/shared/miravel.tokens.json` was derived from a separately supplied design reference for
which no standalone licence file was found. It is **not covered by this project's MIT
grant**; confirm redistribution rights with the design owner or remove/replace the snapshot
before publishing. The generated runtime bundle does not read it. See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for details.
