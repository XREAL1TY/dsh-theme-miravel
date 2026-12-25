# 镜岚 Miravel — implementation detail

A directed extraction from Miravel v1.5.0: Prism / Aether only, and only colour, glass,
background and accessibility. It is not a port of Miravel geometry, typography, shadows or
animation. DSH 0.3.0-rc.4 is the tested runtime range.

## Layers

1. **Token layer** — `src/shared/tokens.js` returns the full 264-token inventory as literal
   `{light, dark}` pairs (82 static, 141 alias, 22 specific, 11 shiki, 5 gradient, 3 material).
   It is installed through `ctx.theme.overrideTokens('dsh-theme-miravel', …)` only while
   `enabled` is true, and disposed on unload or immediately when the master switch turns off.
   Font, radius, shadow, elevation, focus and `--dsh-*` tokens are never included.
   The eight critical values are repeated inline by the boot script for first paint.
   Semantic polarity matters as well as hue: DSH's `BrandWordmark` paints its HARNESS badge
   with `--dsw-alias-label-primary-inverted` over `--dsw-alias-label-primary`, so the
   inverted token is `surface1` in light and `surface2` in dark (not `inkPrimary` in light).
2. **Stylesheet layer** — one `<style data-miravel-theme>` carries CSS custom properties
   (`--mvt-*`) and attribute selectors. Light/dark selection follows
   `body[data-ds-dark-theme]`, not the preference attribute. Glass tier selection is
   `html[data-mvt-tier="regular|clear"]`. The glass rules do not set `!important`, font,
   radius, shadow or focus styles. Layout-affecting rules are limited to the requested
   chrome trims: `chromeCss()` hides the generated top conversation breadcrumb
   (`header[data-window-drag] nav[aria-label]`) without deleting its data, the opaque macOS
   `[data-menu-backing]` is hidden so menus can blur the actual page, and the settings
   navigation gets a one-pixel `border-inline-end` inside its border-box (measured column
   bounds stay 212px / 612px at 824px modal width).
   The additional glass panes in `GLASS_PANELS` (`[data-cm-sidebar-card]`,
   `[data-message-bubble]`, `[data-changed-files]`, `[data-presented-file]`,
   `[data-session-panel]`, `[data-dsh-center-col] header[data-window-drag]`) and
   `GLASS_FIELDS` (native text-entry `input`s, `textarea`s and `select`s scoped to
   `[data-shortcut-modal="settings"]`; hidden, button, checkbox, radio, range, file and
   colour inputs excluded) receive direct tint/blur rather than globally alpha-blending
   content tokens. The conversation-only header selector is deliberate: the Plugin Manager's
   `data-plugin-bar::before` paints the opaque canvas across its page-wide bar, so the same
   light glass tint turned that whole strip near-white. The generic `header[data-window-drag]`
   must not be a glass target; opaque global panels keep their native header background.
   Their material variables
   (`--changes-fill`, `--deliverable-fill` and hover variants) are rebound so opaque child
   fills do not cover the glass. The cost-meter card's high-specificity upstream background
   selector is beaten by repeating its semantic attribute, not by `!important`.
   The open right Sidebar has one additional paint correction. DSH paints each
   dockkit tab host with `--dsw-alias-bg-base`; the Sidebar anchor rebinds that token
   to the glass tint, but wallpaper artwork is visible beneath it. The theme puts the
   tint on the Sidebar's wallpaper stage once and makes the docked
   `GLASS_RIGHT_SIDEBAR_PANE` transparent, so narrow or partial sidebar content
   cannot leave an unfiltered cyan rectangle beside the composer. The accessibility
   fallback restores that pane's opaque `--mvt-glass-solid` fill.
   The composer seat normally fades to an opaque canvas through an inline gradient
   painted behind its card. Over the wallpaper that left a large near-white rectangle
   extending beyond the blurred card. `GLASS_COMPOSER_SEAT` clears only
   `background-image`; its repeated seat attribute outranks DSH's active-phase gradient
   without `!important`. The card keeps its scoped tint, `backdrop-filter`, and opaque
   accessibility fill. Neither correction changes layout or uses `!important`.
   `GLASS_MENUS` targets DSH's shared `[data-menu-material="translucent"]` surface and
   rebinds `--dsw-menu-surface-fill` / `--dsw-menu-backdrop-filter` on it. The blur stays on
   DSH's own `.material` child; a second `backdrop-filter` on the outer surface would create
   a new backdrop root for nested/fixed content. These local variables override the theme's
   body-level Regular menu tokens, so menus follow Regular/Clear and the dark scheme too.
   `GLASS_TRANSPARENT_SECTIONS` targets `[data-shortcut-modal="settings"] .cm-section`:
   `dsh-cost-meter` normally rewrites the dialog token with
   `rgb(from var(--dsw-alias-bg-layer-2) r g b / 1)`. That forced alpha turns the modal's
   translucent tint into an opaque inner sheet, so inside Settings the theme restores
   transparency and lets the already-blurred dialog copy show through. Its amount cards
   use the shared settings material below. `dialog.cm-display-dialog`, the enlarged Cost
   display editor, is in `GLASS_PANELS` and gets the same tint/blur and accessibility
   fallback as other glass.
   `GLASS_SETTINGS_MATERIALS` groups the neutral token families that native settings
   screens and `dsh-cost-meter` paint inside the dialog. The `surface` group
   (`--dsw-alias-settings-card-fill`, `--dsw-alias-bg-layer-1`) receives
   `--mvt-settings-surface`, the active tint cut with 20% transparency. The `control`
   group (`--dsw-alias-bg-base`, `--dsw-alias-bg-layer-3`,
   `--dsw-alias-bg-module-platform`, `--dsw-alias-button-elevated-fill`) receives a
   light ink wash over the active tint, keeping selectors, theme tiles, steppers, compact
   actions and the sidebar-card dropdown readable. The `selected` group
   (`--dsw-alias-appearance-selected-fill`,
   `--dsw-specific-sidebar-nav-item-active`) mixes the brand colour into the tint instead
   of painting the opaque primary tint. These variables are rebound only on
   `[data-shortcut-modal="settings"]`. Nested surfaces add tint alpha over the dialog's
   existing blur, so there is no second `backdrop-filter`. Accent button fills, switch
   tracks, progress fills, credential dots and status badges stay solid. At
   `prefers-reduced-transparency`, `prefers-contrast: more` and `forced-colors`, the three
   settings aliases resolve to the opaque `--mvt-glass-solid` and derived solid colours.
3. **Host boot rows** — `webserver/index-inject` appends a head style and a body script after
   ui-theme's prepended rows. The style carries the resolved canvas, Aurora or local wallpaper
   variables, the solid left sidebar, the glass variables/anchors and panes, and the header
   chrome trim so the first frame does
   not flash. The body script reads the actual dark attribute (with a `matchMedia` fallback
   only when ui-theme's boot marker is absent), writes eight critical tokens inline, sets the
   tier, and publishes a non-sensitive boot hint while configForms is loading. At emit time
   the Host synchronously reads current config and validates the real slot file/magic, so a
   custom first frame does not first flash Aurora. With `enabled: false`, `bootInjections()`
   returns no rows; `themeCss`, `bootHeadCss` and `bootBodyScript` also return empty strings,
   so neither a style slab nor an inline critical-token write can flash before the client
   learns the switch is off.
4. **Host wallpaper routes** — two exact routes: the fixed GET/HEAD/DELETE route and the
   raw-byte upload route. Uploads stream to a temporary file with a hard 20 MiB limit, are
   checked by magic bytes (PNG/JPEG/WebP/AVIF), then atomically renamed. Files live in
   `$DSH_HOME/dsh-theme-miravel/` (fallback `~/.dsh`).
5. **Settings page** — an independent `settings.section` entry (`id: dsh-theme-miravel`,
   `order: 25`) using semantic HTML and DSH theme tokens. It is not a generic settings row and
   loads no Miravel CSS. Its prefixed stylesheet is rendered inside the Section, so unmount
   removes it.

## Glass

| Tier | Light tint | Dark tint | Light filter | Dark filter |
| --- | --- | --- | --- | --- |
| Regular | `rgba(250,248,255,.62)` | `rgba(13,19,38,.52)` | `blur(28px) saturate(185%) brightness(1.04)` | `blur(28px) saturate(185%)` |
| Clear | `rgba(250,248,255,.38)` | `rgba(13,19,38,.28)` | `blur(22px) saturate(190%) brightness(1.04)` | `blur(22px) saturate(190%)` |

Anchors: `[data-composer-card]` rebinds `--dsw-specific-input-major`; the expanded
`[data-sidebar-right-panel][data-sidebar-right-open]` locally rebinds `--dsw-alias-bg-base`
and its `[data-dockkit-surface]` receives the backdrop filter;
`[role="dialog"][aria-modal="true"]` rebinds `--dsw-alias-bg-layer-2`. These are scoped
custom-property rebinds, not global alpha tokens. The token defaults keep menus at Regular;
`GLASS_MENUS` rebinds the shared MenuSurface material so it follows the active tier, and
`--dsw-mask-blur` is `none`. The right panel is already `position:absolute` in DSH;
only `isolation:isolate` is added while it is expanded (never `position:relative`).
DSH keeps the right sidebar's `[data-dockkit-surface]` mounted when the column is collapsed:
an unscoped `backdrop-filter` there produced a transparent blurred slab over ≈864px of the
conversation (including the in-conversation session panel). All right-sidebar glass rules
are therefore gated by `data-sidebar-right-open`, including the reduced-motion/contrast
and forced-colors fallbacks. Backdrop filters sit inside `@supports`, and
`prefers-reduced-transparency: reduce`, `prefers-contrast: more` and `forced-colors: active`
fall back to the opaque `--mvt-glass-solid`.

## Master switch

`normalizeConfig` now has six fields. `enabled` is a strict boolean with default `true`;
anything else (including the string `"false"`) falls back to that default. The Host's
volatile `Config` schema declares `enabled: Schema.boolean().default(true).volatile()`, and
Host boot reads it through the live ref on every index emit. Existing profiles with no
saved `enabled` therefore remain on.

The settings page always stays registered: it is the recovery surface when the theme is
off. `ThemeSwitch.jsx` is a native checkbox with `role="switch"`, the visible heading
`dsh-theme-miravel`, `aria-labelledby`/`aria-describedby`, and an optimistic checked state.
Its visual track uses only DSH tokens; the setting writes through the same validated,
debounced `ThemeController.setField('enabled', boolean)` path as the other fields.

In `src/client/apply.js`, toggling off first empties the Miravel `<style>` text and removes
`data-mvt-tier`/`data-mvt-solid`, then calls the override layer's disposer. DSH publishes
its own theme snapshot in response, retracting our inline tokens; the original layout,
palette and native chrome attributes return in place. No plugin reload happens. Toggling
back on reinstalls the same token source and regenerated CSS from the retained config.
Changing tier or tuning while off never installs an override, because `installOverride()`
guards on `current.config.enabled`. A rejected save rolls the optimistic value back to
the Host snapshot and the subscriber restores the theme. Cleanup still disposes whichever
layer is active. Turning the master switch off is intentionally not the same as disabling
the plugin: wallpaper routes, this settings page, saved preferences and uploaded files
stay available; only themed output is removed. Host boot rows vanish on the next page load.

## Wallpaper

The main conversation paints its wallpaper on the outer frame selected by
`[data-dsh-center-col] div[data-phase]:has([data-conversation-content])`. That frame spans the
toolbar and scrolling content, giving the glass conversation header a real painted
backdrop instead of an opaque canvas. DSH's own `[data-conversation-content]` stage is
suppressed only inside that main frame, so its two pseudo layers never double-paint.
Embedded conversations keep `[data-conversation-content]` as their stage. The expanded
`[data-sidebar-right-panel][data-sidebar-right-open]` remains independent; DSH keeps it
mounted off-screen when collapsed and slides only its children, so gating by
`data-sidebar-right-open` is required to avoid painting while collapsed.
The outer frame and each inner stage have a `::before` fill and an `::after` main layer. The
fill is either Aurora or the same uploaded image as `cover` with
`blur(56px) saturate(112%)`, a 144 px overscan and matching clip. The main layer is the veil
gradient over the uploaded `contain` image, with
`filter: blur(var(--mvt-wp-blur)) saturate(106%)`. The default `--mvt-wp-blur` is `32px`; the
veil follows `wallpaperWash` (default 86%). The frame gets `isolation: isolate` and a
transparent background so its negative-z pseudo layers sit above the frame's canvas and
below its content. Changing either slider only rewrites CSS variables and never re-uploads
or re-decodes.

The open right Sidebar's `::after` prepends the active `--mvt-glass-tint` as a solid
colour layer over its light/dark wallpaper image. That makes the whole frosted panel one
continuous painted stage. Custom wallpapers keep three layers there (tint, veil, contained
image) and declare `100% 100%, 100% 100%, contain`; Aurora's main-image variable is `none`,
so only the tint over its prepared Aurora stage paints above the `::before` fill. The
reduced-transparency, more-contrast and forced-colour branches still hide both pseudo
layers, while glass.js supplies the solid pane fallback.

A config value of `upload` with no Host file is painted as Aurora. The client checks the
fixed slot with HEAD, then actually preloads the image to catch truncated/corrupt files that
still have a valid header: a decode failure falls back to Aurora and shows a missing/decode
message. An ETag (cleaned to a safe token) is preferred as the cache-busting version, and
the theme refreshes this probe when the window regains focus. Focused HEAD refresh also lets
another window notice a same-slot replacement that does not change config.

### Aurora contrast wash

Aurora uses the five-stop `linear-gradient(135deg, …)` at both stage shapes plus three
radial pools (`astralPurple ~.44`, `moonlightCyan ~.44`, `amethyst ~.24`). Sampling the actual
radial geometry across both typical aspects showed that the pools alone drop body ink below
AA (most severely on dark). Aurora therefore has a fixed **in-region canvas wash** layer
above the pools: light alpha `.16`, dark alpha `.68`. It is not a new config field; it does
not respond to `wallpaperBlur`/`wallpaperWash`. Both stage `::before`s contain it; the
`::after` main layer is `none` for Aurora. Worst sampled inkMuted is 4.81 light / 4.85 dark
over 4802 samples per mode; `pnpm checking` regenerates the local role/value table. Pools use the
standard `radial-gradient(ellipse at <x> <y>, … transparent <end>%)` syntax.

## Settings page

`src/client/settings/Section.jsx` subscribes to the same `ThemeController` snapshot as the
theme via `useSyncExternalStore`. It reads the real active scheme with
`useTheme(s => s?.active?.colorScheme)` to select the preview variables; it does not infer
mode from a preference flag.

- `ThemeSwitch.jsx`: default-on `dsh-theme-miravel` master switch; off restores original
  DSH theming without losing this page or any retained preference, and reset turns it on.
- `GlassControls.jsx`: native radio segmented choice for Regular/Clear with summaries and
  tier/menu/field notes.
- `WallpaperControls.jsx`: independent light/dark cards, a live preview from the same
  `--mvt-wp-fill-*` variable as the stage, Aurora/uploaded/missing status, labelled native
  file input (PNG/JPEG/WebP/AVIF, `accept`), upload/replace, remove → Aurora, missing-file and
  format/size notices. No URL field or base64 storage.
- `controls.jsx`: shared button, dismissible notice list, native range with label/output and
  `aria-valuetext`, native radio group, section heading.
- blur: 0–80 px, default 32, only the main-image variable. wash: 0–90%, default 86; values
  below 86 show a live “may fall below WCAG AA” warning but remain saveable. Both are disabled
  with an Aurora explanation when no custom image is actually available.
- Reset: both DELETE requests best-effort, then one batch setting all six fields to their
  defaults (including `enabled: true`); busy/remaining-file notices are honest.
- State feedback: loading, ready/read-only, unavailable configForms, busy, upload/save
  failures, clamp/invalid notices. ARIA: native disabled/fieldset, `aria-busy`,
  `aria-valuetext`, `role=status`/`aria-live`, preview `role=img` alt, labelled inputs.
- `Section.module.css`: only `mvt-` prefixed class rules, mounted with the Section. Colours
  come from DSH theme tokens, fonts are inherited, there is no custom focus outline/box-shadow
  or raw hex/rgb, and every radius uses DSH radius variables.

`src/client/store.js` bridges `configForms`: optimistic pending/inflight layers, a 150 ms
debounce that coalesces same-field changes, serialized `set` operations with path values,
generation protection for older batches, rollback to the Host snapshot and a save-failed
notice on refusal. `writable=false` disables UI writes. Other windows get accepted values
through the shared form mirror. Upload validates size and MIME locally, posts raw bytes to the
one fixed slot route with same-origin credentials, preloads before making it visible, then
sets that slot to `upload`. Remove clears the slot even if DELETE reports a residual file.

## Data and security

The data directory is resolved from `$DSH_HOME` (fallback `~/.dsh`) and created on demand.
Upload accepts raw bytes only, one fixed slot per query, magic-byte-validated PNG/JPEG/WebP/
AVIF, at most 20 MiB (both declared Content-Length rejection and a streaming hard cap with
temp cleanup). SVG/GIF/HTML and non-images get 415; a previous valid file is never overwritten
on rejection. GET/HEAD serve only fixed slot files, with `Content-Type` from the sniffed
type, `X-Content-Type-Options: nosniff`, private revalidation cache headers and an ETag
(`If-None-Match` → 304). DELETE is idempotent 204. `?slot=` must be exactly `light` or
`dark`; user input never becomes a path. A symlink or corrupt header is not treated as an
available image.

### Authentication adaptation for 0.3.0-rc.4

The live Host service directory (`cordis_inspect`) and installed source show that the
0.3.0-rc.4 `connection` service does **not** expose the older `connection.requestRejection`.
Both routes therefore declare `auth: 'required'`: `WebServer.authorize` rejects an
unauthenticated request (401/403/503) before a handler runs and only then passes the live Peer
as the handler's third argument. The handler additionally refuses to run when that Peer is
absent. If an older connection implementation does expose a `requestRejection(req)` function
it is called as an extra belt; its absence is detected and is not a hard error. Upload and
DELETE also check `Origin` against the request Host and reject cross-site `Sec-Fetch-Site`;
GET/HEAD are read-only and require the same route authentication. No anonymous route or
remote fetch/proxy is added.

## Commands and evidence

```sh
pnpm install --store-dir .pnpm-store
node scripts/build.mjs
node --check index.js client.js
node scripts/check-tokens.mjs
node scripts/check-contrast.mjs
node --test test/*.test.mjs     # Node 24: explicit glob, not a directory argument
```

Latest local run: build 116,982 bytes; token check 264/264; contrast default hard gates all
pass; **93 tests pass / 0 fail**. Test areas: full token inventory and
literals, alpha-composited contrast table + Aurora pools, glass values and boundaries, boot
script JSON safety and fallbacks, wallpaper CSS and the real HTTP handler end-to-end, store
optimism/debounce/rollback/readonly/uploads/downloads, actual React 19 SSR of the settings
section, Host registration/schema, and a fake ModuleLoader/DOM apply → cleanup smoke.

The token/contrast checks write machine-readable output and a narrative table to
`reports/`; that directory is local verification output and is git-ignored.

## Verification

`pnpm checking` covers syntax, the 264-token inventory and the alpha-composited contrast
gates. `pnpm test` covers token roles, glass selectors and their accessibility fallbacks,
boot/script safety, wallpaper CSS and the real HTTP handler, store behaviour, server-render
of the settings section and plugin cleanup. Those automated checks do not replace a visual
pass in a live DSH window.

Live checks were performed during development on DSH 0.3.0-rc.4 using window screenshots
and computed-style reads in both colour schemes for the glass surfaces. They are targeted
regressions, not a promise that every future DSH release keeps the same DOM hooks. Reports
and screenshots produced by maintainers are local artifacts under git-ignored `reports/`.
Follow-ups checked settings live in Regular light and in the real dark appearance (then
restored Follow System). The `dsh-cost-meter` section computed transparent inside the
tinted dialog; the preview computed the tint and blur. The settings material pass was
audited on all seven tabs: the only fully opaque RGB fills left are accent buttons,
switch tracks/thumbs, progress fills and status dots/tags. Cards computed translucent
color-mix values (for example light `color(srgb … / .495686)`), controls and selected rows
had alpha below 1, and the navigation divider measured 1px while column bounds stayed
unchanged. A dark Clear probe also stayed readable; the broader visual matrix, including
open shared-menu states and every reduced-motion mode in a live OS, remains a manual check.
The master-switch follow-up observed it on by default in the live 0.3.0-rc.4 window, switched
it off and saw the original DSH palette/layout return immediately (including the settings
page remaining reachable under the original theme), then saw the switch turn back on and
reapply the selected tier. DOM-level computed-style reads were not repeated for this
follow-up; unit tests cover the token-layer disposal, empty stylesheet/attributes, boot-row
omission and reinstall path.
