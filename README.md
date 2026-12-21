<h1 align="center">Miravel for DeepSeek Harness</h1>

<p align="center">
  <img src="icon.svg" width="96" height="96" alt="The Miravel prism icon">
</p>

<p align="center">
  <strong>Prism glass. Aether color. Local wallpaper.</strong><br>
  A visual theme plugin for DeepSeek Harness 0.3.x.
</p>

<p align="center">
  English | <a href="README.zh-CN.md">Chinese (Simplified)</a>
</p>

<p align="center">
  <img src="docs/assets/preview-light.webp" alt="Miravel settings in the Clear glass tier, with the default-on dsh-theme-miravel master switch" width="820">
</p>

Miravel is an independent community theme for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness).
It brings a cool indigo Aether palette, two tiers of Prism glass and local light and dark
wallpapers to the DeepSeek Harness (DSH) interface. It changes color, glass material,
background and accessibility only. Typography, radii, shadows, elevation, focus rings and
layout stay owned by DSH.

## Highlights

- **Default-on master switch.** **Settings -> Miravel** starts with `dsh-theme-miravel`
  switched on. Turning it off immediately removes the theme's stylesheet, token override,
  first-paint rows and tier/accessibility attributes, so the original DSH appearance returns
  without a reload. Glass tier, wallpapers, blur/wash and uploaded files stay saved for the
  next enable. **Restore defaults** turns the switch back on.
- **Aether palette.** 264 token overrides, each an explicit literal `{light, dark}` pair:
  cool indigo ink and surfaces with violet-to-cyan accents. Ordinary content surfaces stay
  opaque.
- **Two glass tiers.** `Regular` is the default; `Clear` is more transparent while keeping
  a readable wash. Prism glass covers the composer, expanded right Sidebar, modal dialogs,
  the optional `dsh-cost-meter` sidebar card, message bubbles, changed and presented file
  cards, the right context panel, the top menu bar and shared menus. On macOS the opaque
  native-vibrancy backing behind DSH menus is hidden so the glass actually blurs the page.
- **One settings surface.** Inside Settings, native and plugin cards, theme tiles,
  selectors, compact actions and active navigation use translucent tints layered over the
  dialog glass instead of opaque neutral boxes. A single quiet vertical rule separates the
  navigation column from the content. Primary buttons and state indicators keep their
  accent color for clarity.
- **Aurora or your own wallpaper.** Aurora is built in. Upload one local image for light
  and one for dark mode; wallpaper is painted only in the conversation body and the expanded
  right Sidebar. Images are contained and centered, with a same-image blurred extension
  filling the rest. A collapsed right Sidebar paints nothing.
- **Bespoke settings page.** **Settings -> Miravel** provides the master switch, glass tier,
  light/dark wallpaper upload or removal, main-image blur, reading veil and restore
  defaults.
- **Readable glass.** Body ink and muted labels pass the theme's contrast gates in both
  tiers, both color schemes and a worst-case custom wallpaper. Aurora is contrast-sampled
  and carries a fixed in-region wash.
- **Local-first and accessible.** No telemetry, remote fetches or base64 storage. Uploads
  stay on disk and are served only by fixed, authentication-gated same-origin routes.
  `prefers-reduced-transparency`, `prefers-contrast: more` and `forced-colors` remove blur
  and fall back to solid Miravel surfaces.

## Light and dark

<p align="center">
  <img src="docs/assets/preview-dark.webp" alt="DeepSeek Harness Settings using the Miravel Aether dark palette and glass cards" width="620">
</p>

The palette follows DSH's active color scheme. Regular and Clear each have dedicated tint
and filter values for light and dark mode, and the glass falls back to an opaque material
when the operating system asks for reduced transparency or increased contrast.

## Requirements and compatibility

- DeepSeek Harness `>=0.3.0-rc.4 <0.4.0-0`; version 0.1.0 is tested on DSH 0.3.0-rc.4.
- Installation uses DSH's bundled plugin manager and the committed `client.js`; Node.js and
  pnpm are **not** required on the installing machine.
- Building and testing from source need Node.js 24+ and pnpm 12.8.1, pinned in `package.json`.

DSH plugins use internal client APIs and presentation hooks. A later DSH release may need
selector or token updates. Please include your DSH version and platform in bug reports.

## Install from GitHub

Miravel is distributed as a GitHub repository, not as a package on npm. Install it through
DSH's own plugin system; no manual clone into the profile, local link or pre-install build is
required. The repository includes the built `client.js` and bundle metadata that the plugin
manager consumes.

1. In DeepSeek Harness open **Plugins -> Add plugin**.
2. Enter the repository address:

   ```text
   https://github.com/XREAL1TY/dsh-theme-miravel
   ```

   The shorthand `github:XREAL1TY/dsh-theme-miravel` is also accepted. This follows the
   default branch. For a reproducible install, pin the release commit:

   ```text
   https://github.com/XREAL1TY/dsh-theme-miravel#<full-40-character-commit-sha>
   ```

3. Choose **Install** and confirm. DSH's plugin manager fetches the repository, validates the
   bundle declaration and compatibility range, installs it as a profile dependency and
   enables it.
4. If an earlier development copy is already installed, remove it in **Plugins** first;
   otherwise the plugin manager reports that `dsh-theme-miravel` is already installed.
5. If DSH asks to reload or restart, do so. Do not enable a second theme that also calls
   `overrideTokens`.
6. Open **Settings -> Miravel** to configure the theme. It is enabled by default.

Version 0.1.0 is the first public release. See the
[releases page](https://github.com/XREAL1TY/dsh-theme-miravel/releases) for release notes.

## Configuration

All six fields live in the profile entry `dsh-theme-miravel` and are volatile:

| Field | Values | Default |
| --- | --- | --- |
| `enabled` | boolean | `true` |
| `glassTier` | `regular` / `clear` | `regular` |
| `wallpaperLight` | `''` (Aurora) / `upload` | `''` |
| `wallpaperDark` | `''` (Aurora) / `upload` | `''` |
| `wallpaperBlur` | integer 0-80 px | `32` |
| `wallpaperWash` | integer 0-90 % | `86` |

Use the settings page rather than editing the profile by hand. `enabled` accepts only a real
boolean; invalid enum values are rejected; numbers outside their range are clamped by the UI
and normalized by the theme. The default reading veil is 86%; values below 86 warn that text
contrast may fall below WCAG AA. Turning the master switch off is optimistic and immediate;
a refused save rolls back to the saved state and turns the theme on again.

## Privacy and local files

- Wallpapers are written only to `$DSH_HOME/dsh-theme-miravel/` (fallback
  `~/.dsh/dsh-theme-miravel/`): `wallpaper-light.<ext>`, `wallpaper-dark.<ext>` and an
  optional `meta.json`.
- PNG, JPEG, WebP and AVIF are accepted by magic bytes up to 20 MiB. SVG, GIF, HTML, remote URLs
  and path-like slot names are refused. The browser receives images only through fixed
  same-origin routes under `/dsh-theme-miravel/wallpaper`; `?slot=` selects one of the two
  fixed files, never a filesystem path.
- POST and DELETE require the authenticated WebServer peer and reject cross-origin or
  cross-site browser requests. Removing a slot in Settings deletes its local file and
  returns that slot to Aurora. Uninstalling the plugin leaves uploaded files behind; delete
  the data directory to remove them.
- Disabling the **plugin** removes its stylesheet, variables, tokens, tier attribute and
  wallpaper routes. The in-page `dsh-theme-miravel` master switch is lighter: it removes
  the theme override and stylesheet immediately, keeps the settings page and its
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

- [docs/DETAIL.md](docs/DETAIL.md) describes the architecture, token and glass layers, routes
  and verification boundary.
- [test/](test/) contains the Node-based unit and integration suite, including CSS contract
  tests for every glass surface and its accessibility fallbacks.
- [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) records provenance and license status for
  the separately sourced Miravel design tokens and the DSH logo artwork.
- See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request and
  [SECURITY.md](SECURITY.md) for private vulnerability reporting.

Design constraints for contributors: keep changes to color, glass, background and
accessibility; prefer semantic DSH DOM hooks over generated class hashes; keep `--mvt-*`
glass variables and every fallback in sync when adding a surface.

## Built for DeepSeek Harness

<p align="center">
  <a href="https://github.com/deepseek-ai/deepseek-harness">
    <img src="docs/assets/dsh-logo.svg" width="64" height="64" alt="DeepSeek Harness logo">
  </a>
</p>

Miravel is an independent community theme, not an official DeepSeek product. The DSH name
and logo are used only to identify the platform this plugin is built for; no endorsement is
implied.

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)

## License

Original `dsh-theme-miravel` code and documentation are released under the
[MIT License](LICENSE) (c) 2026 dsh-theme-miravel contributors.

**Scope note:** the vendored Miravel v1.5.0 design-token snapshot under
`src/shared/miravel.tokens.json` was derived from a separately supplied design reference for
which no standalone license file was found. It is **not covered by this project's MIT
grant**; confirm redistribution rights with the design owner or remove or replace the
snapshot. The generated runtime bundle does not read it. See
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for details.
