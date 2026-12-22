window.__ModuleLoader__.load({ id: "dsh-theme-miravel", factory(require) {
var __MVT_PLUGIN__ = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __export = (target, all) => {
    for (var name2 in all)
      __defProp(target, name2, { get: all[name2], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/client/index.js
  var index_exports = {};
  __export(index_exports, {
    apply: () => apply,
    inject: () => inject,
    name: () => name
  });

  // src/shared/palette.js
  var LIGHT = Object.freeze({
    canvas: "#F7F5FD",
    surface1: "#FFFEFF",
    surface2: "#EFEFFA",
    recessedWell: "#F3F1FB",
    inkPrimary: "#0E1425",
    inkSecondary: "#323A4E",
    inkMuted: "#535B6D",
    border: "#DAD9E9",
    borderStrong: "#9FA4B7",
    primary: "#59459C",
    primaryTint: "#EEEBFE",
    secondary: "#2F747E",
    secondaryTint: "#E1F3F5",
    success: "#00665D",
    successTint: "#DEF5F1",
    warning: "#8A5900",
    warningTint: "#FAEFDF",
    danger: "#A03242",
    dangerTint: "#FEE8E9",
    accentFill: "#59459C",
    accentOnFill: "#FFFEFF",
    accentText: "#59459C",
    accentTint: "#EEEBFE",
    chrome: "#EFEFFA",
    signalFocus: "#2F747E",
    companion: "#8A5900",
    astralPurple: "#ACA4D8",
    moonlightCyan: "#9DD8DB",
    amethyst: "#7971B7",
    moonBlue: "#658EB0",
    mistLavender: "#DED4EF",
    opalWhite: "#F8F4FC"
  });
  var DARK = Object.freeze({
    canvas: "#070C18",
    surface1: "#101627",
    surface2: "#1A2236",
    recessedWell: "#0B101E",
    inkPrimary: "#E9EDF6",
    inkSecondary: "#BDC4D4",
    inkMuted: "#8E98AF",
    border: "#323B53",
    borderStrong: "#4B5570",
    primary: "#C4B5FC",
    primaryTint: "#241E3C",
    secondary: "#8BD2D8",
    secondaryTint: "#0B292E",
    success: "#5AD4BC",
    successTint: "#032C26",
    warning: "#ECC06E",
    warningTint: "#33250A",
    danger: "#F38388",
    dangerTint: "#3C191C",
    accentFill: "#C4B5FC",
    accentOnFill: "#070C18",
    accentText: "#C4B5FC",
    accentTint: "#241E3C",
    chrome: "#101627",
    signalFocus: "#8BD2D8",
    companion: "#ECC06E",
    astralPurple: "#ACA4D8",
    moonlightCyan: "#9DD8DB",
    amethyst: "#7971B7",
    moonBlue: "#658EB0",
    mistLavender: "#DED4EF",
    opalWhite: "#F8F4FC"
  });
  var AETHER = Object.freeze({ light: LIGHT, dark: DARK });
  function hexToRgb(hex) {
    const match = /^#([0-9a-fA-F]{6})$/.exec(hex);
    if (match === null) throw new TypeError(`expected #rrggbb, got ${String(hex)}`);
    const value = Number.parseInt(match[1], 16);
    return { r: value >> 16 & 255, g: value >> 8 & 255, b: value & 255 };
  }
  function alpha(hex, opacity) {
    const { r, g, b } = hexToRgb(hex);
    const a = Math.max(0, Math.min(1, opacity));
    const rendered = Number(a.toFixed(2)).toString().replace(/^0\./, ".");
    return `rgba(${r},${g},${b},${rendered})`;
  }
  function mix(left, right, weight) {
    const a = hexToRgb(left);
    const b = hexToRgb(right);
    const t = Math.max(0, Math.min(1, weight));
    const channel = (x, y) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
    return `#${channel(a.r, b.r)}${channel(a.g, b.g)}${channel(a.b, b.b)}`;
  }
  var rgba = Object.freeze({
    light: Object.freeze({
      primary: (opacity) => alpha(LIGHT.primary, opacity),
      primaryTint: (opacity) => alpha(LIGHT.primaryTint, opacity),
      secondary: (opacity) => alpha(LIGHT.secondary, opacity),
      danger: (opacity) => alpha(LIGHT.danger, opacity),
      dangerTint: (opacity) => alpha(LIGHT.dangerTint, opacity),
      success: (opacity) => alpha(LIGHT.success, opacity),
      warning: (opacity) => alpha(LIGHT.warning, opacity),
      inkPrimary: (opacity) => alpha(LIGHT.inkPrimary, opacity),
      inkSecondary: (opacity) => alpha(LIGHT.inkSecondary, opacity),
      border: (opacity) => alpha(LIGHT.border, opacity),
      borderStrong: (opacity) => alpha(LIGHT.borderStrong, opacity),
      canvas: (opacity) => alpha(LIGHT.canvas, opacity)
    }),
    dark: Object.freeze({
      primary: (opacity) => alpha(DARK.primary, opacity),
      primaryTint: (opacity) => alpha(DARK.primaryTint, opacity),
      secondary: (opacity) => alpha(DARK.secondary, opacity),
      danger: (opacity) => alpha(DARK.danger, opacity),
      dangerTint: (opacity) => alpha(DARK.dangerTint, opacity),
      success: (opacity) => alpha(DARK.success, opacity),
      warning: (opacity) => alpha(DARK.warning, opacity),
      inkPrimary: (opacity) => alpha(DARK.inkPrimary, opacity),
      inkSecondary: (opacity) => alpha(DARK.inkSecondary, opacity),
      border: (opacity) => alpha(DARK.border, opacity),
      borderStrong: (opacity) => alpha(DARK.borderStrong, opacity),
      canvas: (opacity) => alpha(DARK.canvas, opacity)
    })
  });
  var AURORA = Object.freeze({
    light: "linear-gradient(135deg,#F9F7FE 0%,#EFEEFF 28%,#E2F0FE 56%,#DCF4F9 80%,#E1F8F5 100%)",
    dark: "linear-gradient(135deg,#070C18 0%,#1C1135 30%,#0C203D 58%,#002C38 82%,#023232 100%)"
  });
  var GLASS = Object.freeze({
    regular: Object.freeze({
      light: Object.freeze({ tint: "rgba(250,248,255,.62)", filter: "blur(28px) saturate(185%) brightness(1.04)" }),
      dark: Object.freeze({ tint: "rgba(13,19,38,.52)", filter: "blur(28px) saturate(185%)" })
    }),
    clear: Object.freeze({
      light: Object.freeze({ tint: "rgba(250,248,255,.38)", filter: "blur(22px) saturate(190%) brightness(1.04)" }),
      dark: Object.freeze({ tint: "rgba(13,19,38,.28)", filter: "blur(22px) saturate(190%)" })
    })
  });

  // src/shared/config.js
  var ENTRY_ID = "dsh-theme-miravel";
  var TIERS = Object.freeze(["regular", "clear"]);
  var SLOTS = Object.freeze(["light", "dark"]);
  var WALLPAPER_SOURCES = Object.freeze(["", "upload"]);
  var LIMITS = Object.freeze({
    wallpaperBlur: Object.freeze({ min: 0, max: 80, fallback: 32 }),
    wallpaperWash: Object.freeze({ min: 0, max: 90, fallback: 86 })
  });
  var DEFAULT_CONFIG = Object.freeze({
    enabled: true,
    glassTier: "regular",
    wallpaperLight: "",
    wallpaperDark: "",
    wallpaperBlur: 32,
    wallpaperWash: 86
  });
  var CONFIG_FIELDS = Object.freeze(Object.keys(DEFAULT_CONFIG));
  function clampInt(value, min, max, fallback) {
    const number = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
    if (typeof number !== "number" || !Number.isFinite(number)) return fallback;
    return Math.min(max, Math.max(min, Math.round(number)));
  }
  function normalizeConfig(input) {
    const raw = input !== null && typeof input === "object" ? input : {};
    const tier = TIERS.includes(raw.glassTier) ? raw.glassTier : DEFAULT_CONFIG.glassTier;
    return {
      enabled: typeof raw.enabled === "boolean" ? raw.enabled : DEFAULT_CONFIG.enabled,
      glassTier: tier,
      wallpaperLight: WALLPAPER_SOURCES.includes(raw.wallpaperLight) ? raw.wallpaperLight : DEFAULT_CONFIG.wallpaperLight,
      wallpaperDark: WALLPAPER_SOURCES.includes(raw.wallpaperDark) ? raw.wallpaperDark : DEFAULT_CONFIG.wallpaperDark,
      wallpaperBlur: clampInt(raw.wallpaperBlur, LIMITS.wallpaperBlur.min, LIMITS.wallpaperBlur.max, DEFAULT_CONFIG.wallpaperBlur),
      wallpaperWash: clampInt(raw.wallpaperWash, LIMITS.wallpaperWash.min, LIMITS.wallpaperWash.max, DEFAULT_CONFIG.wallpaperWash)
    };
  }
  function washIsLow(config) {
    return normalizeConfig(config).wallpaperWash < 86;
  }

  // src/shared/chrome.js
  var CONVERSATION_TITLE_SELECTOR = "header[data-window-drag] nav[aria-label]";
  function chromeCss() {
    return [
      "/* Requested chrome trim: hide the auto-generated conversation breadcrumb title. */",
      `${CONVERSATION_TITLE_SELECTOR} { display: none; }`
    ].join("\n");
  }

  // src/shared/glass.js
  var GLASS_ANCHORS = Object.freeze([
    "[data-composer-card]",
    // DSH leaves the panel's dockkit surface mounted when the column is
    // collapsed. backdrop-filter still paints there, so glass must follow the
    // expanded state; otherwise it blurs half the conversation and its aside.
    "[data-sidebar-right-panel][data-sidebar-right-open]",
    '[role="dialog"][aria-modal="true"]'
  ]);
  var GLASS_PANELS = Object.freeze([
    "[data-cm-sidebar-card]",
    // dsh-cost-meter billing card in the left sidebar
    "[data-message-bubble]",
    // user conversation bubbles
    "[data-changed-files]",
    // "Edited N files" card in the conversation
    "[data-presented-file]",
    // presented output/file cards in the conversation
    "[data-session-panel]",
    // right-hand environment / context session panel
    // Only the conversation toolbar has a wallpaper-painted backdrop. DSH's
    // other window-drag headers (for example the Plugin Manager page bar) sit
    // over the opaque canvas, where a light tint reads as a solid white slab.
    "[data-dsh-center-col] header[data-window-drag]",
    "dialog.cm-display-dialog"
    // dsh-cost-meter's enlarged display editor opened from Settings
  ]);
  var GLASS_FIELDS = Object.freeze([
    '[data-shortcut-modal="settings"] input:not([type="checkbox"], [type="radio"], [type="range"], [type="file"], [type="hidden"], [type="button"], [type="submit"], [type="reset"], [type="image"], [type="color"])',
    '[data-shortcut-modal="settings"] textarea',
    '[data-shortcut-modal="settings"] select'
  ]);
  var GLASS_MENUS = Object.freeze([
    '[data-menu-material="translucent"]'
  ]);
  var GLASS_SETTINGS_SCOPE = '[data-shortcut-modal="settings"]';
  var GLASS_SETTINGS_MATERIALS = Object.freeze({
    surface: Object.freeze([
      "--dsw-alias-settings-card-fill",
      // native settings cards
      "--dsw-alias-bg-layer-1"
      // Miravel wallpaper cards + dsh-cost-meter cards and notice
    ]),
    control: Object.freeze([
      "--dsw-alias-bg-base",
      // sidebar-card settings' select-like trigger
      "--dsw-alias-bg-layer-3",
      // inline banners and progress tracks
      "--dsw-alias-bg-module-platform",
      // selectors, theme choices, steppers and compact cards
      "--dsw-alias-button-elevated-fill"
      // dsh-cost-meter compact action buttons
    ]),
    selected: Object.freeze([
      "--dsw-alias-appearance-selected-fill",
      // selected appearance tile
      "--dsw-specific-sidebar-nav-item-active"
      // active settings navigation row
    ])
  });
  var GLASS_TRANSPARENT_SECTIONS = Object.freeze([
    `${GLASS_SETTINGS_SCOPE} .cm-section`
  ]);
  var GLASS_RIGHT_SIDEBAR_PANE = '[data-sidebar-right-panel][data-sidebar-right-open] [data-dockkit-surface] [data-dockkit-host="dock"] > [data-dockkit-pane]';
  var GLASS_COMPOSER_SEAT = '[data-composer-seat][data-conversation-region="composer"][data-composer-seat]';
  var GLASS_SURFACES = Object.freeze([
    "[data-composer-card]",
    "[data-sidebar-right-panel][data-sidebar-right-open] [data-dockkit-surface]",
    '[role="dialog"][aria-modal="true"]',
    ...GLASS_PANELS,
    ...GLASS_FIELDS
  ]);
  var MASK_LAYER = "@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))";
  var GLASS_HOVER_TINT = "color-mix(in srgb, var(--mvt-glass-tint) 88%, var(--dsw-alias-state-business-primary))";
  var BOOSTED_PANELS = /* @__PURE__ */ new Map([
    ["[data-cm-sidebar-card]", "[data-cm-sidebar-card][data-cm-sidebar-card][data-cm-sidebar-card]"]
  ]);
  function glassTarget(selector) {
    return `html body ${BOOSTED_PANELS.get(selector) ?? selector}`;
  }
  function glassVariables() {
    const { regular, clear } = GLASS;
    return [
      "html {",
      `  --mvt-glass-tint: ${regular.light.tint};`,
      `  --mvt-glass-filter: ${regular.light.filter};`,
      "  --mvt-glass-solid: #FFFEFF;",
      "}",
      'html[data-mvt-tier="clear"] {',
      `  --mvt-glass-tint: ${clear.light.tint};`,
      `  --mvt-glass-filter: ${clear.light.filter};`,
      "}",
      "body[data-ds-dark-theme] {",
      `  --mvt-glass-tint: ${regular.dark.tint};`,
      `  --mvt-glass-filter: ${regular.dark.filter};`,
      "  --mvt-glass-solid: #101627;",
      "}",
      'html[data-mvt-tier="clear"] body[data-ds-dark-theme] {',
      `  --mvt-glass-tint: ${clear.dark.tint};`,
      `  --mvt-glass-filter: ${clear.dark.filter};`,
      "}"
    ].join("\n");
  }
  function glassAnchors() {
    return [
      "/* Scoped tint rebinds: these custom properties inherit only inside the anchor. */",
      "[data-composer-card] { --dsw-specific-input-major: var(--mvt-glass-tint); }",
      "[data-sidebar-right-panel][data-sidebar-right-open] { --dsw-alias-bg-base: var(--mvt-glass-tint); }",
      '[role="dialog"][aria-modal="true"] { --dsw-alias-bg-layer-2: var(--mvt-glass-tint); }',
      "/* The right Sidebar tint is painted once by its wallpaper stage. */",
      `${glassTarget(GLASS_RIGHT_SIDEBAR_PANE)} { background-color: transparent; }`,
      "/* DSH fades its composer seat into an opaque canvas. Over the wallpaper that",
      "   reads as a bright rectangle behind the glass card. Keep only the card paint. */",
      `${glassTarget(GLASS_COMPOSER_SEAT)} { background-image: none; }`,
      "",
      "/* Settings keeps the dialog glass through its cards and compact controls.",
      "   These aliases build on the active Regular/Clear and light/dark tint, then",
      "   feed only neutral DSH tokens already scoped inside the settings dialog. */",
      `${GLASS_SETTINGS_SCOPE} {`,
      "  --mvt-settings-surface: color-mix(in srgb, var(--mvt-glass-tint) 80%, transparent);",
      "  --mvt-settings-control: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--mvt-glass-tint));",
      "  --mvt-settings-selected: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--mvt-glass-tint));",
      ...Object.entries(GLASS_SETTINGS_MATERIALS).flatMap(([kind, tokens]) => tokens.map((token) => `  ${token}: var(--mvt-settings-${kind});`)),
      "}",
      `/* A single quiet rule separates the navigation column from settings content. */`,
      `${GLASS_SETTINGS_SCOPE} > nav { border-inline-end: 1px solid var(--dsw-alias-border-l2); }`,
      "",
      "/* User-requested additional panes: tint the painted layer directly. */",
      ...GLASS_PANELS.map((selector) => `${glassTarget(selector)} { background-color: var(--mvt-glass-tint); }`),
      ...GLASS_FIELDS.map((selector) => `${glassTarget(selector)} { background-color: var(--mvt-glass-tint); }`),
      ...GLASS_TRANSPARENT_SECTIONS.map((selector) => `${glassTarget(selector)} { background-color: transparent; }`),
      // ChangedFiles sets --changes-fill on its root; keep its header transparent
      // over the root pane and keep a tinted (not opaque surface) hover.
      `html [data-changed-files] { --changes-fill: transparent; --changes-hover: ${GLASS_HOVER_TINT}; }`,
      // Deliverables define --deliverable-* on their row root and paint the file
      // card through them. Rebind there so its normal and hover states stay glass.
      `html [data-presented-files-row] { --deliverable-fill: var(--mvt-glass-tint); --deliverable-hover: ${GLASS_HOVER_TINT}; }`,
      "",
      "/* DSH shared menus already own a backdrop-filtered material child. Retint it on the",
      "   material owner (not on the outer panel) so the active Prism tier and scheme apply. */",
      ...GLASS_MENUS.map((selector) => `${selector} { --dsw-menu-surface-fill: var(--mvt-glass-tint); --dsw-menu-backdrop-filter: var(--mvt-glass-filter); }`),
      "/* On macOS DSH places an opaque native-vibrancy backing behind MenuSurface.",
      "   Hide that backing so Prism glass actually blurs the page content behind a menu. */",
      "html[data-platform='darwin'] body [data-menu-backing] { display: none; }",
      "",
      "/* Blur only where the engine supports backdrop-filter; otherwise tint remains. */",
      `${MASK_LAYER} {`,
      ...GLASS_SURFACES.flatMap((selector) => [
        `  ${selector} {`,
        "    backdrop-filter: var(--mvt-glass-filter);",
        "    -webkit-backdrop-filter: var(--mvt-glass-filter);",
        "  }"
      ]),
      "}"
    ].join("\n");
  }
  function accessibleFallback() {
    return [
      "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {",
      "  [data-composer-card] {",
      "    --dsw-specific-input-major: var(--mvt-glass-solid);",
      "    backdrop-filter: none;",
      "    -webkit-backdrop-filter: none;",
      "  }",
      "  [data-sidebar-right-panel][data-sidebar-right-open] { --dsw-alias-bg-base: var(--mvt-glass-solid); }",
      "  [data-sidebar-right-panel][data-sidebar-right-open] [data-dockkit-surface] {",
      "    backdrop-filter: none;",
      "    -webkit-backdrop-filter: none;",
      "  }",
      `  ${glassTarget(GLASS_RIGHT_SIDEBAR_PANE)} { background-color: var(--mvt-glass-solid); }`,
      '  [role="dialog"][aria-modal="true"] {',
      "    --dsw-alias-bg-layer-2: var(--mvt-glass-solid);",
      "    backdrop-filter: none;",
      "    -webkit-backdrop-filter: none;",
      "  }",
      // Settings cards and controls normally stack a second tinted layer inside
      // the modal; fall back to opaque tokens without any extra backdrop filter.
      `  ${GLASS_SETTINGS_SCOPE} {`,
      "    --mvt-settings-surface: var(--mvt-glass-solid);",
      "    --mvt-settings-control: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--mvt-glass-solid));",
      "    --mvt-settings-selected: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--mvt-glass-solid));",
      "  }",
      // Keep hover highlights on the opaque fallback without replacing the pane.
      "  html [data-changed-files] { --changes-fill: transparent; --changes-hover: var(--dsw-alias-interactive-bg-hover); }",
      "  html [data-presented-files-row] { --deliverable-fill: var(--mvt-glass-solid); --deliverable-hover: var(--mvt-glass-solid); }",
      ...GLASS_PANELS.flatMap((selector) => [
        `  ${glassTarget(selector)} {`,
        "    background-color: var(--mvt-glass-solid);",
        "    backdrop-filter: none;",
        "    -webkit-backdrop-filter: none;",
        "  }"
      ]),
      ...GLASS_FIELDS.flatMap((selector) => [
        `  ${glassTarget(selector)} {`,
        "    background-color: var(--mvt-glass-solid);",
        "    backdrop-filter: none;",
        "    -webkit-backdrop-filter: none;",
        "  }"
      ]),
      ...GLASS_MENUS.map((selector) => `  ${selector} { --dsw-menu-surface-fill: var(--mvt-glass-solid); --dsw-menu-backdrop-filter: none; }`),
      "}",
      "@media (forced-colors: active) {",
      `  ${GLASS_SETTINGS_SCOPE} {`,
      "    --mvt-settings-surface: var(--mvt-glass-solid);",
      "    --mvt-settings-control: color-mix(in srgb, var(--dsw-alias-label-primary) 6%, var(--mvt-glass-solid));",
      "    --mvt-settings-selected: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, var(--mvt-glass-solid));",
      "  }",
      ...GLASS_SURFACES.flatMap((selector) => [
        `  ${selector} {`,
        "    backdrop-filter: none;",
        "    -webkit-backdrop-filter: none;",
        "  }"
      ]),
      `  ${glassTarget(GLASS_RIGHT_SIDEBAR_PANE)} { background-color: var(--mvt-glass-solid); }`,
      ...GLASS_MENUS.map((selector) => `  ${selector} { --dsw-menu-surface-fill: var(--mvt-glass-solid); --dsw-menu-backdrop-filter: none; }`),
      "}"
    ].join("\n");
  }
  function glassCss() {
    return [glassVariables(), glassAnchors(), accessibleFallback()].join("\n\n");
  }
  function canvasCss() {
    return [
      "html { background-color: #F7F5FD; }",
      "html:has(body[data-ds-dark-theme]) { background-color: #070C18; }",
      "body { background-color: #F7F5FD; }",
      "body[data-ds-dark-theme] { background-color: #070C18; }"
    ].join("\n");
  }
  function baseThemeCss(config = void 0) {
    normalizeConfig(config);
    return [canvasCss(), glassCss(), chromeCss()].join("\n\n");
  }

  // src/shared/static-tokens.js
  var STATIC_TOKENS = Object.freeze({
    "--dsw-static-amber-100": { light: "#FAEFDF", dark: "#33250A" },
    "--dsw-static-amber-400": { light: "#B78625", dark: "#CC9B45" },
    "--dsw-static-amber-500": { light: "#8A5900", dark: "#ECC06E" },
    "--dsw-static-amber-600": { light: "#6A4300", dark: "#F2D08F" },
    "--dsw-static-amber-900": { light: "#33250A", dark: "#FCF3DD" },
    "--dsw-static-blue-100": { light: "#E1F3F5", dark: "#0B292E" },
    "--dsw-static-blue-300": { light: "#A7DADE", dark: "#1A5560" },
    "--dsw-static-blue-400": { light: "#7ABBC2", dark: "#4E9FA9" },
    "--dsw-static-blue-450": { light: "#57A1AA", dark: "#6DBAC2" },
    "--dsw-static-blue-50": { light: "#EAF8FA", dark: "#071E26" },
    "--dsw-static-blue-500": { light: "#2F747E", dark: "#8BD2D8" },
    "--dsw-static-blue-50p": { light: "#E7F7F9", dark: "#082129" },
    "--dsw-static-blue-600": { light: "#235C66", dark: "#A6DFE4" },
    "--dsw-static-blue-75": { light: "#DDF4F6", dark: "#0A262D" },
    "--dsw-static-blue-800": { light: "#123C46", dark: "#C4ECEF" },
    "--dsw-static-blue-900": { light: "#0B2C35", dark: "#D9F5F6" },
    "--dsw-static-blue-950": { light: "#061C23", dark: "#ECFCFC" },
    "--dsw-static-deepseek-100": { light: "#EEEBFE", dark: "#241E3C" },
    "--dsw-static-deepseek-200": { light: "#DAD3F6", dark: "#342B58" },
    "--dsw-static-deepseek-300": { light: "#C4B8EE", dark: "#4B3E7E" },
    "--dsw-static-deepseek-400": { light: "#9D8AD4", dark: "#8A75C8" },
    "--dsw-static-deepseek-450": { light: "#8069BC", dark: "#A894E4" },
    "--dsw-static-deepseek-50": { light: "#F5F2FE", dark: "#1B1533" },
    "--dsw-static-deepseek-500": { light: "#59459C", dark: "#C4B5FC" },
    "--dsw-static-deepseek-600": { light: "#47367F", dark: "#D4C8FF" },
    "--dsw-static-deepseek-700-delete": { light: "#352966", dark: "#DED4FF" },
    "--dsw-static-deepseek-800": { light: "#271F4D", dark: "#E7DFFF" },
    "--dsw-static-deepseek-900": { light: "#1B1538", dark: "#EEEBFE" },
    "--dsw-static-green-100": { light: "#DEF5F1", dark: "#032C26" },
    "--dsw-static-green-400": { light: "#4CA99E", dark: "#1F897B" },
    "--dsw-static-green-500": { light: "#00665D", dark: "#5AD4BC" },
    "--dsw-static-green-500-a08": { light: "rgba(0,102,93,.08)", dark: "rgba(90,212,188,.08)" },
    "--dsw-static-green-500-a12": { light: "rgba(0,102,93,.12)", dark: "rgba(90,212,188,.12)" },
    "--dsw-static-green-900": { light: "#032C26", dark: "#B8F1E5" },
    "--dsw-static-neutral-00": { light: "#FFFEFF", dark: "#FFFEFF" },
    "--dsw-static-neutral-100": { light: "#F7F5FD", dark: "#DEE1EC" },
    "--dsw-static-neutral-1000": { light: "#0E1425", dark: "#070C18" },
    "--dsw-static-neutral-150": { light: "#F3F1FB", dark: "#C9CEDA" },
    "--dsw-static-neutral-200": { light: "#EFEFFA", dark: "#B6BCCC" },
    "--dsw-static-neutral-250": { light: "#E7E6F3", dark: "#A3AABE" },
    "--dsw-static-neutral-300": { light: "#DFDDEB", dark: "#9199AE" },
    "--dsw-static-neutral-400": { light: "#C4C2D2", dark: "#70788E" },
    "--dsw-static-neutral-50": { light: "#FCFBFE", dark: "#F1F2F9" },
    "--dsw-static-neutral-500": { light: "#ABAABF", dark: "#596178" },
    "--dsw-static-neutral-550": { light: "#9998AD", dark: "#4B5369" },
    "--dsw-static-neutral-600": { light: "#85869D", dark: "#3E465B" },
    "--dsw-static-neutral-700": { light: "#676A80", dark: "#2A3247" },
    "--dsw-static-neutral-800": { light: "#42475C", dark: "#1A2236" },
    "--dsw-static-neutral-850": { light: "#323A4E", dark: "#141C2E" },
    "--dsw-static-neutral-900": { light: "#232A3C", dark: "#101627" },
    "--dsw-static-neutral-bluish-00": { light: "#FFFEFF", dark: "#FFFEFF" },
    "--dsw-static-neutral-bluish-100": { light: "#EFEFFA", dark: "#C6CDDF" },
    "--dsw-static-neutral-bluish-1000": { light: "#0E1425", dark: "#070C18" },
    "--dsw-static-neutral-bluish-150": { light: "#E9E8F5", dark: "#B8C0D3" },
    "--dsw-static-neutral-bluish-200": { light: "#E2E1F0", dark: "#AEB6CB" },
    "--dsw-static-neutral-bluish-300": { light: "#CECFE2", dark: "#919BB5" },
    "--dsw-static-neutral-bluish-310": { light: "#C8CADE", dark: "#8B95B0" },
    "--dsw-static-neutral-bluish-400": { light: "#AEB2C8", dark: "#707B98" },
    "--dsw-static-neutral-bluish-50": { light: "#F9F8FE", dark: "#F3F5FB" },
    "--dsw-static-neutral-bluish-500": { light: "#959BB3", dark: "#596581" },
    "--dsw-static-neutral-bluish-55": { light: "#F7F6FD", dark: "#EEF1F9" },
    "--dsw-static-neutral-bluish-60": { light: "#F5F4FC", dark: "#E8ECF6" },
    "--dsw-static-neutral-bluish-600": { light: "#7C849D", dark: "#45506A" },
    "--dsw-static-neutral-bluish-700": { light: "#626B85", dark: "#303B54" },
    "--dsw-static-neutral-bluish-75": { light: "#F2F1FA", dark: "#DDE2EF" },
    "--dsw-static-neutral-bluish-750": { light: "#565F79", dark: "#29334B" },
    "--dsw-static-neutral-bluish-800": { light: "#4A536C", dark: "#222C43" },
    "--dsw-static-neutral-bluish-850": { light: "#3E475F", dark: "#1B2438" },
    "--dsw-static-neutral-bluish-875": { light: "#364056", dark: "#172033" },
    "--dsw-static-neutral-bluish-90": { light: "#F0EFFA", dark: "#D0D6E5" },
    "--dsw-static-neutral-bluish-900": { light: "#2B344A", dark: "#131C2F" },
    "--dsw-static-neutral-bluish-950": { light: "#202940", dark: "#0C1425" },
    "--dsw-static-red-100": { light: "#FEE8E9", dark: "#3C191C" },
    "--dsw-static-red-400": { light: "#CF6977", dark: "#D7646B" },
    "--dsw-static-red-400-a12": { light: "rgba(207,105,119,.12)", dark: "rgba(215,100,107,.12)" },
    "--dsw-static-red-50": { light: "#FEF5F5", dark: "#2B1114" },
    "--dsw-static-red-500": { light: "#A03242", dark: "#F38388" },
    "--dsw-static-red-600": { light: "#862331", dark: "#F8A2A6" },
    "--dsw-static-red-600-a08": { light: "rgba(134,35,49,.08)", dark: "rgba(248,162,166,.08)" },
    "--dsw-static-red-900": { light: "#3C191C", dark: "#FFE4E5" },
    "--dsw-static-violet-400": { light: "#8E7BCB", dark: "#C4B5FC" },
    "--dsw-static-violet-600": { light: "#59459C", dark: "#9F8BE4" }
  });

  // src/shared/tokens.js
  var TOKEN_SOURCE = "dsh-theme-miravel";
  var BOOT_TOKENS = Object.freeze([
    "--dsw-alias-bg-base",
    "--dsw-alias-label-primary",
    "--dsw-alias-label-secondary",
    "--dsw-alias-label-tertiary",
    "--dsw-alias-markdown-code-block",
    "--dsw-specific-sidebar-fill",
    "--dsw-alias-border-l2",
    "--dsw-alias-brand-primary"
  ]);
  var pair = (light, dark) => ({ light, dark });
  var role = (name2) => pair(LIGHT[name2], DARK[name2]);
  var alphaPair = (name2, lightOpacity, darkOpacity = lightOpacity) => pair(alpha(LIGHT[name2], lightOpacity), alpha(DARK[name2], darkOpacity));
  var mixPair = (from, to, lightWeight, darkWeight = lightWeight) => pair(mix(LIGHT[from], LIGHT[to], lightWeight), mix(DARK[from], DARK[to], darkWeight));
  var inkPrimary = role("inkPrimary");
  var inkSecondary = role("inkSecondary");
  var inkMuted = role("inkMuted");
  var canvas = role("canvas");
  var surface1 = role("surface1");
  var surface2 = role("surface2");
  var recessedWell = role("recessedWell");
  var primary = role("primary");
  var primaryTint = role("primaryTint");
  var secondary = role("secondary");
  var danger = role("danger");
  var warning = role("warning");
  var success = role("success");
  var onColor = role("accentOnFill");
  var CORE_TOKENS = Object.freeze({
    // ── Boot subset (also written inline by bootBodyScript) ─────────────────
    "--dsw-alias-bg-base": canvas,
    "--dsw-alias-label-primary": inkPrimary,
    "--dsw-alias-label-secondary": inkSecondary,
    "--dsw-alias-label-tertiary": inkMuted,
    "--dsw-alias-markdown-code-block": recessedWell,
    "--dsw-specific-sidebar-fill": role("chrome"),
    "--dsw-alias-border-l2": pair(alpha(LIGHT.border, 0.8), alpha(DARK.border, 0.8)),
    "--dsw-alias-brand-primary": primary,
    // ── Text and link roles ─────────────────────────────────────────────────
    "--dsw-alias-label-caption": inkMuted,
    "--dsw-alias-label-dimmed": inkMuted,
    "--dsw-alias-label-on-color": onColor,
    "--dsw-alias-label-primary-bluish": primary,
    "--dsw-alias-label-primary-dimmed": inkPrimary,
    "--dsw-alias-label-primary-foreground": onColor,
    // Native DSH inverts the light label too: this token is the light HARNESS
    // badge lettering on the dark wordmark, and dark ink on the light badge in
    // the dark theme. Copying inkPrimary here made the light badge text invisible.
    "--dsw-alias-label-primary-inverted": pair(LIGHT.surface1, DARK.surface2),
    "--dsw-alias-label-shimmer": alphaPair("inkPrimary", 0.3, 0.45),
    "--dsw-alias-link": secondary,
    "--dsw-alias-brand-text": primary,
    "--dsw-alias-brand-primary-invert": onColor,
    "--dsw-alias-brand-primary-new-colorprimary-new-color": primary,
    // ── Opaque content surfaces and scoped-glass bases ──────────────────────
    "--dsw-alias-bg-layer-1": surface1,
    "--dsw-alias-bg-layer-2": surface1,
    "--dsw-alias-bg-layer-3": surface2,
    "--dsw-alias-bg-overlay": surface2,
    "--dsw-alias-bg-module-platform": surface2,
    "--dsw-alias-bg-presentation-stage": pair("#070C18", "#070C18"),
    "--dsw-alias-bg-multi-select": primaryTint,
    "--dsw-alias-bg-skeleton": alphaPair("inkPrimary", 0.04, 0.08),
    "--dsw-alias-card-fill": surface1,
    "--dsw-alias-card-fill-hover": surface2,
    "--dsw-alias-card-tile-fill": recessedWell,
    "--dsw-alias-settings-card-fill": surface1,
    "--dsw-alias-settings-card-stroke": pair(alpha(LIGHT.border, 0.8), alpha(DARK.border, 0.8)),
    "--dsw-alias-appearance-selected-fill": primaryTint,
    "--dsw-alias-appearance-selected-border": alphaPair("primary", 0.55),
    "--dsw-alias-markdown-inline-code": pair(LIGHT.surface2, DARK.surface2),
    "--dsw-specific-bubble": primaryTint,
    "--dsw-specific-bubble-highlight": pair(mix(LIGHT.primaryTint, LIGHT.primary, 0.12), mix(DARK.primaryTint, DARK.primary, 0.15)),
    "--dsw-specific-input-major": surface1,
    "--dsw-specific-login-input": pair(LIGHT.surface2, DARK.canvas),
    "--dsw-specific-selector": surface2,
    "--dsw-specific-tip": surface2,
    "--dsw-specific-guide-hero": surface2,
    "--dsw-specific-file-upload-track": pair("rgba(0,0,0,.08)", "rgba(0,0,0,.08)"),
    // ── Masks and overlays keep the cold indigo rather than pure black ──────
    "--dsw-alias-bg-mask-1": pair("rgba(14,20,37,.24)", "rgba(7,12,24,.50)"),
    "--dsw-alias-bg-mask-2": pair("rgba(14,20,37,.12)", "rgba(7,12,24,.20)"),
    "--dsw-alias-bg-mask-3": pair("rgba(14,20,37,.48)", "rgba(7,12,24,.48)"),
    "--dsw-alias-bg-mask-photo": pair("rgba(14,20,37,.88)", "rgba(7,12,24,.88)"),
    "--dsw-alias-bg-mask-drop": pair("rgba(247,245,253,.70)", "rgba(7,12,24,.70)"),
    "--dsw-alias-bg-document-preview": pair(LIGHT.surface2, DARK.recessedWell),
    "--dsw-alias-bg-document-selection": alphaPair("primary", 0.22, 0.28),
    "--dsw-alias-label-document-preview": pair(LIGHT.inkSecondary, DARK.inkSecondary),
    "--dsw-alias-label-deep-diving": primary,
    "--dsw-alias-label-deep-diving-shimmer": mixPair("primary", "primaryTint", 0.35, 0.35),
    // ── Borders ─────────────────────────────────────────────────────────────
    "--dsw-alias-border-l1": pair(alpha(LIGHT.border, 0.55), alpha(DARK.border, 0.55)),
    "--dsw-alias-border-l3": pair(alpha(LIGHT.borderStrong, 0.6), alpha(DARK.borderStrong, 0.6)),
    "--dsw-alias-border-l4": pair(alpha(LIGHT.borderStrong, 0.85), alpha(DARK.borderStrong, 0.85)),
    "--dsw-alias-border-l2-darkmode-thin": pair(alpha(LIGHT.border, 0.45), alpha(DARK.borderStrong, 0.45)),
    "--dsw-alias-border-selected": alphaPair("primary", 0.65),
    "--dsw-alias-border-inverted": pair("rgba(14,20,37,.06)", "rgba(233,237,246,.06)"),
    "--dsw-alias-border-inverted2": pair("rgba(14,20,37,.10)", "rgba(233,237,246,.10)"),
    // ── Brand, buttons and interactive layers ───────────────────────────────
    "--dsw-alias-button-primary-fill": primary,
    "--dsw-alias-button-primary-hover": mixPair("primary", "inkPrimary", 0.16, 0.18),
    "--dsw-alias-button-primary-dimmed": pair(mix(LIGHT.primaryTint, LIGHT.primary, 0.22), mix(DARK.primaryTint, DARK.primary, 0.25)),
    "--dsw-alias-button-contrast-fill": pair(LIGHT.inkPrimary, DARK.inkPrimary),
    "--dsw-alias-button-elevated-fill": surface1,
    "--dsw-alias-button-floating-fill": surface1,
    "--dsw-alias-button-floating-hover": surface2,
    "--dsw-alias-button-ghost-active-border": pair(LIGHT.borderStrong, DARK.borderStrong),
    "--dsw-alias-button-ghost-active-fill": primaryTint,
    "--dsw-alias-button-ghost-active-hover": mixPair("primaryTint", "primary", 0.1, 0.12),
    "--dsw-alias-button-info-fill": secondary,
    "--dsw-alias-button-info-hover": mixPair("secondary", "inkPrimary", 0.12, 0.16),
    "--dsw-alias-button-tool-bar-fill": pair("rgba(14,20,37,.48)", "rgba(7,12,24,.52)"),
    "--dsw-alias-button-tool-bar-fill-invisible": pair("rgba(14,20,37,.30)", "rgba(7,12,24,.36)"),
    "--dsw-alias-button-tool-bar-hover": pair("rgba(14,20,37,.60)", "rgba(7,12,24,.68)"),
    "--dsw-alias-interactive-bg-hover": alphaPair("inkPrimary", 0.06, 0.08),
    "--dsw-alias-interactive-bg-active": alphaPair("inkPrimary", 0.1, 0.14),
    "--dsw-alias-interactive-bg-hover-accent": alphaPair("primary", 0.14, 0.2),
    "--dsw-alias-interactive-bg-hover-danger": alphaPair("danger", 0.05, 0.15),
    "--dsw-alias-interactive-bg-hover-solid": surface2,
    // ── Status and semantic accents ─────────────────────────────────────────
    "--dsw-alias-state-success-primary": success,
    "--dsw-alias-state-success-secondary": pair(mix(LIGHT.success, LIGHT.canvas, 0.22), mix(DARK.success, DARK.canvas, 0.22)),
    "--dsw-alias-state-success-tertiary": role("successTint"),
    "--dsw-alias-state-error-primary": danger,
    "--dsw-alias-state-error-secondary": pair(mix(LIGHT.danger, LIGHT.canvas, 0.22), mix(DARK.danger, DARK.canvas, 0.18)),
    "--dsw-alias-state-warn-primary": warning,
    "--dsw-alias-state-warn-secondary": pair(mix(LIGHT.warning, LIGHT.canvas, 0.22), mix(DARK.warning, DARK.canvas, 0.18)),
    "--dsw-alias-state-warn-tertiary": role("warningTint"),
    "--dsw-alias-state-warn-label": warning,
    "--dsw-alias-state-business-primary": primary,
    "--dsw-alias-state-business-tertiary": role("primaryTint"),
    "--dsw-alias-state-done-primary": primary,
    "--dsw-alias-state-idle-primary": pair(LIGHT.borderStrong, DARK.borderStrong),
    // ── Left sidebar: solid fallback, no vibrancy wash and no backdrop ──────
    "--dsw-specific-sidebar-tint": role("chrome"),
    "--dsw-specific-sidebar-wash-top": pair("transparent", "transparent"),
    "--dsw-specific-sidebar-wash-top-clear": pair("transparent", "transparent"),
    "--dsw-specific-sidebar-wash-bottom": pair("transparent", "transparent"),
    "--dsw-specific-sidebar-wash-bottom-clear": pair("transparent", "transparent"),
    "--dsw-specific-sidebar-glass-fill": surface2,
    "--dsw-specific-sidebar-glass-hover": surface1,
    "--dsw-specific-sidebar-glass-collapsed-fill": surface2,
    "--dsw-specific-sidebar-glass-collapsed-hover": surface1,
    "--dsw-specific-sidebar-nav-item-active": primaryTint,
    "--dsw-specific-sidebar-nav-item-active-accent": pair(mix(LIGHT.primaryTint, LIGHT.primary, 0.12), mix(DARK.primaryTint, DARK.primary, 0.18)),
    "--dsw-specific-sidebar-right-flash": primary,
    // ── Menu token defaults are Regular; glass CSS retints MenuSurface for the active tier ──
    "--dsw-specific-menu": pair("rgba(250,248,255,.62)", "rgba(13,19,38,.52)"),
    "--dsw-menu-surface-fill": pair("rgba(250,248,255,.62)", "rgba(13,19,38,.52)"),
    "--dsw-menu-backdrop-filter": pair("blur(28px) saturate(185%) brightness(1.04)", "blur(28px) saturate(185%)"),
    "--dsw-mask-blur": pair("none", "none"),
    "--dsw-alias-menu-group-header-fill": pair("rgba(239,239,250,.94)", "rgba(26,34,54,.94)"),
    "--dsw-alias-menu-icon": inkSecondary,
    "--dsw-alias-scrollbar-bg-l1": pair(alpha(LIGHT.border, 0.55), alpha(DARK.border, 0.7)),
    "--dsw-alias-scrollbar-bg-l2": pair(alpha(LIGHT.border, 0.7), alpha(DARK.border, 0.85)),
    "--dsw-alias-scrollbar-hover-l1": pair(alpha(LIGHT.borderStrong, 0.65), alpha(DARK.borderStrong, 0.75)),
    "--dsw-alias-scrollbar-hover-l2": pair(alpha(LIGHT.borderStrong, 0.8), alpha(DARK.borderStrong, 0.9)),
    // ── Tooltip, toast, switch and trajectory core ──────────────────────────
    "--dsw-alias-toast-bg": pair(LIGHT.recessedWell, DARK.surface2),
    "--dsw-alias-toast-label": inkPrimary,
    "--dsw-alias-toast-action": primary,
    "--dsw-alias-tooltip-bg": pair(LIGHT.inkPrimary, DARK.surface2),
    "--dsw-alias-tooltip-label": pair(LIGHT.surface1, DARK.inkPrimary),
    "--dsw-alias-tooltip-key-bg": pair("rgba(255,254,255,.14)", "rgba(233,237,246,.12)"),
    "--dsw-alias-switch-thumb": surface1,
    "--dsw-alias-trajectory-accent": primary,
    "--dsw-alias-turn-trigger-bg": recessedWell,
    "--dsw-alias-turn-trigger-bg-hover": surface2
  });
  var EXTRA_TOKENS = Object.freeze({
    // ── Charts and diffs ─────────────────────────────────────────────────────
    "--dsw-alias-chart-messages": primary,
    "--dsw-alias-chart-system": inkSecondary,
    "--dsw-alias-chart-tools": secondary,
    "--dsw-alias-code-diff-added": success,
    "--dsw-alias-code-diff-deleted": danger,
    "--dsw-alias-file-diff-added-bg": role("successTint"),
    "--dsw-alias-file-diff-added-gutter": pair(mix(LIGHT.successTint, LIGHT.success, 0.06), mix(DARK.successTint, DARK.success, 0.1)),
    "--dsw-alias-file-diff-added-marker": success,
    "--dsw-alias-file-diff-deleted-bg": role("dangerTint"),
    "--dsw-alias-file-diff-deleted-gutter": pair(mix(LIGHT.dangerTint, LIGHT.danger, 0.05), mix(DARK.dangerTint, DARK.danger, 0.1)),
    "--dsw-alias-file-diff-deleted-marker": danger,
    // ── Hovercard: an opaque deep-indigo card with luminous labels ──────────
    "--dsw-alias-hovercard-bg": pair(DARK.surface2, DARK.surface2),
    "--dsw-alias-hovercard-label-primary": pair("#F5F7FC", "#F5F7FC"),
    "--dsw-alias-hovercard-label-secondary": pair("#BDC4D4", "#BDC4D4"),
    "--dsw-alias-hovercard-label-tertiary": pair("#8E98AF", "#8E98AF"),
    "--dsw-alias-hovercard-state-done": pair("#C4B5FC", "#C4B5FC"),
    "--dsw-alias-hovercard-state-error": pair("#F38388", "#F38388"),
    // ── Illustrations: Aether pastel / deep surfaces, never native blue ─────
    "--dsw-alias-illustration-background": pair(LIGHT.surface2, DARK.surface2),
    "--dsw-alias-illustration-backing": pair(mix(LIGHT.surface2, LIGHT.border, 0.55), DARK.surface1),
    "--dsw-alias-illustration-detail": pair(mix(LIGHT.primary, LIGHT.surface2, 0.55), mix(DARK.primary, DARK.surface2, 0.45)),
    "--dsw-alias-illustration-inset": pair(LIGHT.surface1, DARK.recessedWell),
    "--dsw-alias-illustration-shadow": pair(LIGHT.surface1, DARK.surface1),
    "--dsw-alias-illustration-surface": pair(LIGHT.surface1, DARK.surface1),
    // ── JSON tree tokens ────────────────────────────────────────────────────
    "--dsw-alias-json-tree-hover": alphaPair("primary", 0.08, 0.12),
    "--dsw-alias-json-tree-icon": primary,
    "--dsw-alias-json-tree-keyword": primary,
    "--dsw-alias-json-tree-number": warning,
    "--dsw-alias-json-tree-property": secondary,
    "--dsw-alias-json-tree-punctuation": inkMuted,
    "--dsw-alias-json-tree-string": success,
    // ── Markdown surfaces and badges ────────────────────────────────────────
    "--dsw-alias-markdown-citation": role("secondaryTint"),
    "--dsw-alias-markdown-code-block-banner": surface2,
    "--dsw-alias-markdown-code-segment-selected": pair(LIGHT.surface1, DARK.surface2),
    "--dsw-alias-markdown-code-segment-unselected": pair(LIGHT.surface2, DARK.recessedWell),
    "--dsw-alias-markdown-placeholder": inkMuted,
    "--dsw-alias-markdown-tag": primaryTint,
    // ── Onboarding aliases ──────────────────────────────────────────────────
    "--dsw-alias-onboarding-accent": primary,
    "--dsw-alias-onboarding-card-fill": surface1,
    "--dsw-alias-onboarding-checkbox-border": pair(LIGHT.borderStrong, DARK.borderStrong),
    "--dsw-alias-onboarding-secondary-fill": surface2,
    // ── Shiki 11: syntax anchors on the recessed well ──────────────────────
    "--shiki-background": recessedWell,
    "--shiki-foreground": inkPrimary,
    "--shiki-token-comment": inkMuted,
    "--shiki-token-constant": warning,
    "--shiki-token-function": secondary,
    "--shiki-token-keyword": primary,
    "--shiki-token-link": secondary,
    "--shiki-token-parameter": primary,
    "--shiki-token-punctuation": inkSecondary,
    "--shiki-token-string": success,
    "--shiki-token-string-expression": success,
    // ── Gradients: full functions for the two think fades, stop lists for
    //    onboarding's conic/linear card border consumers (DSH's native shape).
    "--dsw-linear-gradient-think": pair(
      "linear-gradient(180deg, #FFFEFF 20.19%, transparent 100%)",
      "linear-gradient(180deg, #101627 20.19%, transparent 100%)"
    ),
    "--dsw-linear-think-select": pair(
      "linear-gradient(180deg, #EFEFFA 20.19%, transparent 100%)",
      "linear-gradient(180deg, #1A2236 20.19%, transparent 100%)"
    ),
    "--dsw-gradient-onboarding-violet-stops": pair(
      "#59459C 33.102%, #7971B7 50.954%, #ACA4D8 85.326%, #59459C 100%",
      "#7971B7 33.102%, #ACA4D8 50.954%, #C4B5FC 85.326%, #7971B7 100%"
    ),
    "--dsw-gradient-onboarding-blue-stops": pair(
      "#4D789B 18.75%, #658EB0 51.78%, #A5CEDF 86.252%, #4D789B 100%",
      "#658EB0 18.75%, #83B5D1 51.78%, #C3E6F2 86.252%, #658EB0 100%"
    ),
    "--dsw-gradient-onboarding-cyan-stops": pair(
      "#2F747E 21.154%, #63ADB4 50.954%, #9DD8DB 85.326%, #2F747E 100%",
      "#2F747E 21.154%, #5EAAB2 50.954%, #C5EAEC 85.326%, #2F747E 100%"
    )
  });
  var FULL_TOKENS = Object.freeze({
    ...STATIC_TOKENS,
    ...CORE_TOKENS,
    ...EXTRA_TOKENS
  });
  function tokensFor(_state = void 0) {
    const out = {};
    for (const [key, value] of Object.entries(FULL_TOKENS)) out[key] = { light: value.light, dark: value.dark };
    return out;
  }

  // src/shared/wallpaper.js
  var STAGE_SELECTORS = Object.freeze([
    "[data-conversation-content]",
    // DSH keeps the right panel mounted off-screen while collapsed (its own
    // children slide away). Its pseudo-elements are not children of that slide,
    // so scope them to the real expanded state or they paint an empty slab.
    "[data-sidebar-right-panel][data-sidebar-right-open]"
  ]);
  var STAGE_JOINED = STAGE_SELECTORS.join(",\n");
  var CONVERSATION_BACKDROP_SELECTOR = "[data-dsh-center-col] div[data-phase]:has([data-conversation-content])";
  var WALLPAPER_PAINT_SELECTORS = Object.freeze([CONVERSATION_BACKDROP_SELECTOR, ...STAGE_SELECTORS]);
  var WALLPAPER_ROUTE = "/dsh-theme-miravel/wallpaper";
  var WALLPAPER_UPLOAD_ROUTE = "/dsh-theme-miravel/wallpaper/upload";
  var WALLPAPER_MAX_BYTES = 20 * 1024 * 1024;
  var WALLPAPER_OVERSCAN_PX = 144;
  var WALLPAPER_FILL_FILTER = "blur(56px) saturate(112%)";
  var WALLPAPER_MAIN_SATURATION = "saturate(106%)";
  var AURORA_POOLS = Object.freeze([
    Object.freeze({ name: "astralPurple", rgb: "172,164,216", opacity: 0.44, x: 0.16, y: 0.18, end: 0.48 }),
    Object.freeze({ name: "moonlightCyan", rgb: "157,216,219", opacity: 0.44, x: 0.86, y: 0.86, end: 0.5 }),
    Object.freeze({ name: "amethyst", rgb: "121,113,183", opacity: 0.24, x: 0.78, y: 0.28, end: 0.44 })
  ]);
  var AURORA_WASH = Object.freeze({ light: 0.16, dark: 0.68 });
  function auroraImage(mode) {
    if (mode !== "light" && mode !== "dark") throw new TypeError(`unknown color mode ${String(mode)}`);
    const wash = alpha(mode === "dark" ? DARK.canvas : LIGHT.canvas, AURORA_WASH[mode]);
    const washLayer = `linear-gradient(${wash},${wash})`;
    const pools = AURORA_POOLS.map(
      (pool) => `radial-gradient(ellipse at ${Number((pool.x * 100).toFixed(2))}% ${Number((pool.y * 100).toFixed(2))}%,rgba(${pool.rgb},${pool.opacity}) 0%,rgba(${pool.rgb},0) ${Number((pool.end * 100).toFixed(2))}%)`
    );
    return [washLayer, ...pools, AURORA[mode]].join(",");
  }
  var AURORA_IMAGES = Object.freeze({
    light: auroraImage("light"),
    dark: auroraImage("dark")
  });
  function veilColor(mode, wash) {
    const base = mode === "dark" ? DARK.canvas : LIGHT.canvas;
    return alpha(base, normalizeConfig({ ...DEFAULT_CONFIG, wallpaperWash: wash }).wallpaperWash / 100);
  }
  function localWallpaperUrl(slot, version = "") {
    if (slot !== "light" && slot !== "dark") throw new TypeError(`unknown wallpaper slot ${String(slot)}`);
    const token = String(version ?? "").replace(/[^A-Za-z0-9._-]/g, "").slice(0, 64) || "0";
    return `${WALLPAPER_ROUTE}?slot=${slot}&v=${token}`;
  }
  function availabilityOf(availability, slot) {
    const value = availability !== null && typeof availability === "object" ? availability[slot] : void 0;
    if (typeof value === "boolean") return { available: value, version: "" };
    if (value !== null && typeof value === "object") {
      return { available: value.available === true, version: value.version ?? value.mtimeMs ?? value.etag ?? "" };
    }
    return { available: false, version: "" };
  }
  function slotState(mode, configInput, availability = void 0) {
    const config = normalizeConfig(configInput);
    const requested = mode === "dark" ? config.wallpaperDark : config.wallpaperLight;
    if (requested !== "upload") return { mode: "aurora", available: false, version: "" };
    const available = availabilityOf(availability, mode);
    if (!available.available) return { mode: "missing", available: false, version: "" };
    return { mode: "custom", available: true, version: available.version };
  }
  function wallpaperVariables(configInput, availability = void 0) {
    const config = normalizeConfig(configInput);
    const variables = {
      "--mvt-wp-blur": `${config.wallpaperBlur}px`,
      "--mvt-wp-fill-overscan": `${WALLPAPER_OVERSCAN_PX}px`,
      "--mvt-wp-veil-light": veilColor("light", config.wallpaperWash),
      "--mvt-wp-veil-dark": veilColor("dark", config.wallpaperWash)
    };
    for (const mode of ["light", "dark"]) {
      const state = slotState(mode, config, availability);
      if (state.mode === "custom") {
        const veil = variables[`--mvt-wp-veil-${mode}`];
        const url = localWallpaperUrl(mode, state.version);
        const image = `linear-gradient(${veil},${veil}),url("${url}")`;
        variables[`--mvt-wp-fill-${mode}`] = image;
        variables[`--mvt-wp-main-${mode}`] = image;
        variables[`--mvt-wp-fill-filter-${mode}`] = WALLPAPER_FILL_FILTER;
        variables[`--mvt-wp-main-filter-${mode}`] = `blur(var(--mvt-wp-blur)) ${WALLPAPER_MAIN_SATURATION}`;
      } else {
        variables[`--mvt-wp-fill-${mode}`] = AURORA_IMAGES[mode];
        variables[`--mvt-wp-main-${mode}`] = "none";
        variables[`--mvt-wp-fill-filter-${mode}`] = "none";
        variables[`--mvt-wp-main-filter-${mode}`] = "none";
      }
    }
    return variables;
  }
  function wallpaperVariablesCss(configInput, availability = void 0) {
    const variables = wallpaperVariables(configInput, availability);
    const lines = Object.entries(variables).map(([name2, value]) => `  ${name2}: ${value};`);
    return `html {
${lines.join("\n")}
}`;
  }
  function fillPseudo() {
    return `${WALLPAPER_PAINT_SELECTORS.map((selector) => `${selector}::before`).join(",\n")}`;
  }
  function mainPseudo() {
    return `${WALLPAPER_PAINT_SELECTORS.map((selector) => `${selector}::after`).join(",\n")}`;
  }
  function darkFillPseudo() {
    return `${WALLPAPER_PAINT_SELECTORS.map((selector) => `body[data-ds-dark-theme] ${selector}::before`).join(",\n")}`;
  }
  function darkMainPseudo() {
    return `${WALLPAPER_PAINT_SELECTORS.map((selector) => `body[data-ds-dark-theme] ${selector}::after`).join(",\n")}`;
  }
  function wallpaperCss(configInput, availability = void 0) {
    const config = normalizeConfig(configInput);
    return [
      "/* Stage geometry. The right panel is already absolute; isolation only while open. */",
      "[data-conversation-content] { position: relative; isolation: isolate; }",
      "[data-sidebar-right-panel][data-sidebar-right-open] { isolation: isolate; }",
      "/* Main conversation: one backdrop behind both its toolbar and content. */",
      `${CONVERSATION_BACKDROP_SELECTOR} { position: relative; isolation: isolate; background-color: transparent; }`,
      `${CONVERSATION_BACKDROP_SELECTOR} [data-conversation-content]::before,`,
      `${CONVERSATION_BACKDROP_SELECTOR} [data-conversation-content]::after { display: none; }`,
      "",
      "/* Edge extension (custom: same image cover + fixed blur) or Aurora pools. */",
      `${fillPseudo()} {`,
      '  content: "";',
      "  position: absolute;",
      "  z-index: -1;",
      "  pointer-events: none;",
      "  inset: calc(-1 * var(--mvt-wp-fill-overscan, 144px));",
      "  background-image: var(--mvt-wp-fill-light);",
      "  background-size: cover;",
      "  background-position: center;",
      "  background-repeat: no-repeat;",
      "  filter: var(--mvt-wp-fill-filter-light);",
      "  clip-path: inset(var(--mvt-wp-fill-overscan, 144px));",
      "}",
      `${darkFillPseudo()} {`,
      "  background-image: var(--mvt-wp-fill-dark);",
      "  filter: var(--mvt-wp-fill-filter-dark);",
      "}",
      "",
      "/* Main image: veil stretches, image is contained and centered \u2014 never cover. */",
      `${mainPseudo()} {`,
      '  content: "";',
      "  position: absolute;",
      "  z-index: -1;",
      "  pointer-events: none;",
      "  inset: 0;",
      "  background-image: var(--mvt-wp-main-light);",
      "  background-size: 100% 100%, contain;",
      "  background-position: center, center;",
      "  background-repeat: no-repeat, no-repeat;",
      "  filter: var(--mvt-wp-main-filter-light);",
      "}",
      `${darkMainPseudo()} {`,
      "  background-image: var(--mvt-wp-main-dark);",
      "  filter: var(--mvt-wp-main-filter-dark);",
      "}",
      "",
      "/* The open right Sidebar is one continuous glass pane. Tint its wallpaper",
      "   stage up front so gaps in docked content cannot expose a sharp rectangle. */",
      "[data-sidebar-right-panel][data-sidebar-right-open]::after {",
      "  background-image: linear-gradient(var(--mvt-glass-tint), var(--mvt-glass-tint)), var(--mvt-wp-main-light);",
      "  background-size: 100% 100%, 100% 100%, contain;",
      "}",
      "body[data-ds-dark-theme] [data-sidebar-right-panel][data-sidebar-right-open]::after {",
      "  background-image: linear-gradient(var(--mvt-glass-tint), var(--mvt-glass-tint)), var(--mvt-wp-main-dark);",
      "}",
      "",
      "@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {",
      `  ${fillPseudo()},`,
      `  ${mainPseudo()} { display: none; }`,
      "}",
      "@media (forced-colors: active) {",
      `  ${fillPseudo()},`,
      `  ${mainPseudo()} { display: none; background-image: none; }`,
      "}",
      "",
      `/* wash=${config.wallpaperWash}; blur=${config.wallpaperBlur}px; Aurora ignores both. */`
    ].join("\n");
  }

  // src/shared/boot.js
  function themeCss(configInput, availability = void 0) {
    const config = normalizeConfig(configInput);
    if (!config.enabled) return "";
    return [
      baseThemeCss(config),
      wallpaperVariablesCss(config, availability),
      wallpaperCss(config, availability)
    ].join("\n\n");
  }

  // src/client/store.js
  var ALLOWED_IMAGE_TYPES = Object.freeze([
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/avif"
  ]);
  var SLOT_FIELD = Object.freeze({ light: "wallpaperLight", dark: "wallpaperDark" });
  function emptyAvailability() {
    return {
      light: { available: false, version: "" },
      dark: { available: false, version: "" }
    };
  }
  function availabilityFromBoot(boot) {
    const output = emptyAvailability();
    for (const slot of SLOTS) {
      const value = boot?.availability?.[slot];
      if (value === true) output[slot] = { available: true, version: "" };
      else if (value !== null && typeof value === "object" && value.available === true) {
        output[slot] = { available: true, version: String(value.version ?? "") };
      }
    }
    return output;
  }
  function cloneAvailability(availability) {
    return {
      light: { ...availability.light },
      dark: { ...availability.dark }
    };
  }
  function createImageProbe() {
    if (typeof globalThis.Image !== "function") return null;
    return (url) => new Promise((resolve) => {
      const image = new globalThis.Image();
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
      image.src = url;
    });
  }
  function responseVersion(response, fallback) {
    let etag;
    try {
      etag = response.headers?.get?.("etag");
    } catch {
    }
    const clean = typeof etag === "string" ? etag.replace(/[^A-Za-z0-9._-]/g, "") : "";
    return clean || fallback;
  }
  var ThemeController = class {
    /**
     * @param {object} options
     * @param {object} options.form DSH configForm for the theme entry.
     * @param {object} [options.boot] window.__MIRAVEL_BOOT__ hint from bootBodyScript.
     * @param {typeof fetch} [options.fetchImpl] injectable for tests.
     * @param {(url: string) => Promise<boolean>|boolean} [options.preloadImage] decode probe; null in Node.
     * @param {number} [options.debounceMs]
     * @param {() => number} [options.now]
     */
    constructor(options) {
      this.form = options.form;
      this.boot = options.boot ?? globalThis.__MIRAVEL_BOOT__;
      this.fetchImpl = options.fetchImpl ?? globalThis.fetch?.bind(globalThis);
      this.preloadImage = options.preloadImage !== void 0 ? options.preloadImage : createImageProbe();
      this.debounceMs = options.debounceMs ?? 150;
      this.now = options.now ?? (() => Date.now());
      this.setTimer = options.setTimer ?? setTimeout;
      this.clearTimer = options.clearTimer ?? clearTimeout;
      this.listeners = /* @__PURE__ */ new Set();
      this.pending = /* @__PURE__ */ new Map();
      this.inflight = /* @__PURE__ */ new Map();
      this.gen = 0;
      this.noticeSeq = 0;
      this.notices = [];
      this.busy = { light: false, dark: false, reset: false };
      this.availability = availabilityFromBoot(this.boot);
      this.timer = null;
      this.flushing = null;
      this.disposed = false;
      this.refreshSeq = 0;
      this.lastStatus = this.form.getSnapshot().status;
      this.lastHostSlots = this.hostConfig();
      this.unsubscribe = this.form.subscribe(() => {
        this.onFormChange();
      });
      this.snapshot = this.composeSnapshot();
    }
    /** Host view of the six fields, with the boot hint only before first sync. */
    hostConfig() {
      const synced = this.form.getSnapshot();
      if (synced.status === "ready" && synced.value !== null && typeof synced.value === "object") {
        return normalizeConfig(synced.value);
      }
      return normalizeConfig(this.boot?.config ?? DEFAULT_CONFIG);
    }
    /** Effective view = last Host value + optimistic pending/in-flight values. */
    effectiveConfig() {
      const config = { ...this.hostConfig() };
      for (const layer of [this.pending, this.inflight]) {
        for (const [field, entry] of layer) config[field] = entry.value;
      }
      return normalizeConfig(config);
    }
    composeSnapshot() {
      const synced = this.form.getSnapshot();
      return {
        config: this.effectiveConfig(),
        hostConfig: this.hostConfig(),
        status: synced.status,
        writable: synced.status === "ready" && synced.writable === true,
        revision: synced.revision,
        availability: cloneAvailability(this.availability),
        busy: { ...this.busy },
        notices: this.notices.map((notice) => ({ ...notice }))
      };
    }
    getSnapshot = () => this.snapshot;
    subscribe = (listener) => {
      this.listeners.add(listener);
      return () => {
        this.listeners.delete(listener);
      };
    };
    emit() {
      if (this.disposed) return;
      this.snapshot = this.composeSnapshot();
      for (const listener of [...this.listeners]) {
        try {
          listener();
        } catch (error) {
          console.warn("[miravel] store listener failed", error);
        }
      }
    }
    onFormChange() {
      const synced = this.form.getSnapshot();
      const host = this.hostConfig();
      const slotsChanged = SLOTS.some((slot) => host[SLOT_FIELD[slot]] !== this.lastHostSlots[SLOT_FIELD[slot]]);
      const becameReady = this.lastStatus !== "ready" && synced.status === "ready";
      this.lastStatus = synced.status;
      this.lastHostSlots = host;
      this.emit();
      if (synced.status === "ready" && (becameReady || slotsChanged)) void this.refreshAvailability();
    }
    async loadsImage(url) {
      if (typeof this.preloadImage !== "function") return true;
      try {
        return await this.preloadImage(url) === true;
      } catch {
        return false;
      }
    }
    /**
     * Check the two fixed local routes with HEAD. A missing or failed slot is
     * never treated as custom; wallpaperVariables paints Aurora for it.
     */
    async refreshAvailability() {
      if (typeof this.fetchImpl !== "function") return;
      const seq = ++this.refreshSeq;
      const host = this.hostConfig();
      const next = emptyAvailability();
      await Promise.all(SLOTS.map(async (slot) => {
        if (host[SLOT_FIELD[slot]] !== "upload") return;
        try {
          const response = await this.fetchImpl(`${WALLPAPER_ROUTE}?slot=${slot}`, {
            method: "HEAD",
            credentials: "same-origin",
            cache: "no-store"
          });
          if (response.ok) {
            const version = responseVersion(response, String(this.now()));
            if (await this.loadsImage(localWallpaperUrl(slot, version))) {
              next[slot] = { available: true, version };
            }
          }
        } catch {
        }
      }));
      if (this.disposed || seq !== this.refreshSeq) return;
      this.availability = next;
      this.emit();
    }
    addNotice(code, extra = {}) {
      if (this.notices.some((notice) => notice.code === code && notice.slot === extra.slot)) return;
      this.notices = [...this.notices.slice(-5), { id: ++this.noticeSeq, code, ...extra }];
      this.emit();
    }
    dismissNotice(id) {
      this.notices = this.notices.filter((notice) => notice.id !== id);
      this.emit();
    }
    scheduleFlush() {
      if (this.timer !== null || this.flushing !== null || this.disposed) return;
      this.timer = this.setTimer(() => {
        this.timer = null;
        void this.flush();
      }, this.debounceMs);
    }
    /**
     * Stage one field optimistically. Invalid enum values are refused with a
     * notice; numeric values are clamped to their documented range.
     */
    setField(field, value) {
      if (this.disposed) return false;
      if (!CONFIG_FIELDS.includes(field)) return false;
      if (!this.form.getSnapshot().writable || this.form.getSnapshot().status !== "ready") {
        this.addNotice("readOnly");
        return false;
      }
      if (field === "glassTier" && !TIERS.includes(value)) {
        this.addNotice("invalidValue", { field });
        return false;
      }
      if (field === "enabled" && typeof value !== "boolean") {
        this.addNotice("invalidValue", { field });
        return false;
      }
      if ((field === "wallpaperLight" || field === "wallpaperDark") && !WALLPAPER_SOURCES.includes(value)) {
        this.addNotice("invalidValue", { field });
        return false;
      }
      const raw = typeof value === "string" && value.trim() !== "" && field !== "glassTier" && field !== "enabled" && !field.startsWith("wallpaperLight") && !field.startsWith("wallpaperDark") ? Number(value) : value;
      const normalized = normalizeConfig({ ...this.effectiveConfig(), [field]: raw });
      if ((field === "wallpaperBlur" || field === "wallpaperWash") && normalized[field] !== raw) {
        this.addNotice("valueClamped", { field });
      }
      this.pending.set(field, { value: normalized[field], gen: ++this.gen });
      this.emit();
      this.scheduleFlush();
      return true;
    }
    /** Send currently staged fields; resolves true only when every batch was accepted. */
    flush() {
      if (this.disposed) return Promise.resolve(false);
      if (this.flushing !== null) {
        if (this.timer !== null) {
          this.clearTimer(this.timer);
          this.timer = null;
        }
        return this.flushing.then(() => this.pending.size > 0 ? this.flush() : true);
      }
      if (this.timer !== null) {
        this.clearTimer(this.timer);
        this.timer = null;
      }
      if (this.pending.size === 0) return Promise.resolve(true);
      this.flushing = this.runFlush().finally(() => {
        this.flushing = null;
        if (this.pending.size > 0 && this.timer === null && !this.disposed) this.scheduleFlush();
      });
      return this.flushing;
    }
    async runFlush() {
      let allAccepted = true;
      while (this.pending.size > 0 && !this.disposed) {
        const batch = [...this.pending.entries()];
        this.pending.clear();
        for (const [field, entry] of batch) this.inflight.set(field, entry);
        this.emit();
        const ops = batch.map(([field, entry]) => ({ op: "set", path: [field], value: entry.value }));
        let accepted = false;
        try {
          accepted = await this.form.mutate(ops);
        } catch {
          accepted = false;
        }
        for (const [field, entry] of batch) {
          if (this.inflight.get(field)?.gen === entry.gen) this.inflight.delete(field);
        }
        if (!accepted) {
          allAccepted = false;
          this.addNotice("saveFailed");
        } else {
          this.lastHostSlots = this.hostConfig();
        }
        this.emit();
      }
      return allAccepted;
    }
    /** Upload raw local bytes to one fixed slot, then activate that slot. */
    async upload(slot, file) {
      if (!SLOTS.includes(slot) || this.busy[slot] || this.busy.reset) return false;
      if (!this.form.getSnapshot().writable || this.form.getSnapshot().status !== "ready") {
        this.addNotice("readOnly");
        return false;
      }
      const bytes = Number(file?.size);
      if (!Number.isFinite(bytes) || bytes <= 0) {
        this.addNotice("uploadFailed", { slot });
        return false;
      }
      if (bytes > WALLPAPER_MAX_BYTES) {
        this.addNotice("tooLarge", { slot });
        return false;
      }
      const type = typeof file?.type === "string" ? file.type.toLowerCase() : "";
      if (type !== "" && !ALLOWED_IMAGE_TYPES.includes(type)) {
        this.addNotice("unsupported", { slot });
        return false;
      }
      if (typeof this.fetchImpl !== "function") {
        this.addNotice("uploadFailed", { slot });
        return false;
      }
      this.busy[slot] = true;
      this.emit();
      try {
        const response = await this.fetchImpl(`${WALLPAPER_UPLOAD_ROUTE}?slot=${slot}`, {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: { "Content-Type": type || "application/octet-stream" },
          body: file
        });
        if (!response.ok) {
          const code = response.status === 413 ? "tooLarge" : response.status === 415 ? "unsupported" : response.status === 401 || response.status === 403 ? "forbidden" : "uploadFailed";
          this.addNotice(code, { slot });
          return false;
        }
        const body = await response.json().catch(() => null);
        if (body?.ok !== true) {
          this.addNotice("uploadFailed", { slot });
          return false;
        }
        const version = String(body?.version ?? this.now());
        const decoded = await this.loadsImage(localWallpaperUrl(slot, version));
        this.availability = {
          ...this.availability,
          [slot]: decoded ? { available: true, version } : { available: false, version: "" }
        };
        this.emit();
        if (!decoded) this.addNotice("decodeFailed", { slot });
        this.setField(SLOT_FIELD[slot], "upload");
        const accepted = await this.flush();
        return decoded && accepted;
      } catch {
        this.addNotice("uploadFailed", { slot });
        return false;
      } finally {
        this.busy[slot] = false;
        this.emit();
      }
    }
    /** Best-effort DELETE, then clear the slot to Aurora. */
    async remove(slot) {
      if (!SLOTS.includes(slot) || this.busy[slot] || this.busy.reset) return false;
      if (!this.form.getSnapshot().writable || this.form.getSnapshot().status !== "ready") {
        this.addNotice("readOnly");
        return false;
      }
      this.busy[slot] = true;
      this.emit();
      let residual = false;
      try {
        if (typeof this.fetchImpl === "function") {
          const response = await this.fetchImpl(`${WALLPAPER_ROUTE}?slot=${slot}`, {
            method: "DELETE",
            credentials: "same-origin",
            cache: "no-store"
          });
          residual = response.status !== 204 && !response.ok;
        } else {
          residual = true;
        }
      } catch {
        residual = true;
      }
      this.availability = {
        ...this.availability,
        [slot]: { available: false, version: "" }
      };
      this.setField(SLOT_FIELD[slot], "");
      const accepted = await this.flush();
      if (accepted && residual) this.addNotice("removeResidual", { slot });
      this.busy[slot] = false;
      this.emit();
      return accepted;
    }
    /** Remove both local files best-effort and write all five defaults atomically. */
    async reset() {
      if (this.busy.reset || this.busy.light || this.busy.dark) return false;
      if (!this.form.getSnapshot().writable || this.form.getSnapshot().status !== "ready") {
        this.addNotice("readOnly");
        return false;
      }
      this.busy.reset = true;
      this.emit();
      let residual = false;
      try {
        for (const slot of SLOTS) {
          if (typeof this.fetchImpl !== "function") {
            residual = true;
            continue;
          }
          try {
            const response = await this.fetchImpl(`${WALLPAPER_ROUTE}?slot=${slot}`, {
              method: "DELETE",
              credentials: "same-origin",
              cache: "no-store"
            });
            if (response.status !== 204 && !response.ok) residual = true;
          } catch {
            residual = true;
          }
        }
        this.availability = emptyAvailability();
        this.pending.clear();
        for (const field of CONFIG_FIELDS) {
          this.pending.set(field, { value: DEFAULT_CONFIG[field], gen: ++this.gen });
        }
        this.emit();
        const accepted = await this.flush();
        if (accepted && residual) this.addNotice("resetResidual");
        return accepted;
      } finally {
        this.busy.reset = false;
        this.emit();
      }
    }
    /** Tell the caller whether one slot is showing a local image right now. */
    slotState(slot) {
      return slotState(slot, this.snapshot.config, this.snapshot.availability);
    }
    dispose() {
      if (this.disposed) return;
      this.disposed = true;
      if (this.timer !== null) this.clearTimer(this.timer);
      this.timer = null;
      this.unsubscribe?.();
      this.listeners.clear();
    }
  };

  // src/client/settings/Section.jsx
  var import_react3 = __require("react");

  // src/client/settings/controls.jsx
  var import_react = __require("react");
  var import_jsx_runtime = __require("react/jsx-runtime");
  function Button({ variant = "secondary", className = "", ...props }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: `mvt-button mvt-button--${variant} ${className}`.trim(), ...props });
  }
  function RangeControl({
    id,
    label,
    description,
    value,
    min,
    max,
    step = 1,
    unit = "",
    onChange,
    disabled = false,
    note,
    noteTone = "hint"
  }) {
    const fallbackId = (0, import_react.useId)();
    const inputId = id ?? `mvt-range-${fallbackId}`;
    const descriptionId = description ? `${inputId}-description` : void 0;
    const noteId = note ? `${inputId}-note` : void 0;
    const describedBy = [descriptionId, noteId].filter(Boolean).join(" ") || void 0;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "mvt-field", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "mvt-field__head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: inputId, children: label }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("output", { htmlFor: inputId, className: "mvt-field__value", children: [
          value,
          unit
        ] })
      ] }),
      description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { id: descriptionId, className: "mvt-hint", children: description }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "input",
        {
          id: inputId,
          className: "mvt-range",
          type: "range",
          min,
          max,
          step,
          value,
          disabled,
          "aria-valuetext": `${value}${unit}`,
          "aria-describedby": describedBy,
          onChange: (event) => onChange(Number(event.currentTarget.value))
        }
      ),
      note && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { id: noteId, className: `mvt-note mvt-note--${noteTone}`, role: noteTone === "warning" ? "status" : void 0, children: note })
    ] });
  }
  function NoticeList({ notices, onDismiss, t }) {
    if (!notices || notices.length === 0) return null;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mvt-notices", role: "status", "aria-live": "polite", children: notices.map((notice) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "mvt-notice", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mvt-notice__text", children: t(`notice.${notice.code}`) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "button",
        {
          type: "button",
          className: "mvt-notice__dismiss",
          "aria-label": t("notice.dismiss"),
          onClick: () => onDismiss(notice.id),
          children: "\xD7"
        }
      )
    ] }, notice.id)) });
  }
  function SegmentedChoice({ legend, value, options, onChange, disabled = false }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { className: "mvt-choice", disabled, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", { className: "mvt-choice__legend", children: legend }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mvt-choice__options", children: options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: `mvt-choice__option${value === option.value ? " mvt-choice__option--selected" : ""}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            className: "mvt-choice__input",
            type: "radio",
            name: legend,
            value: option.value,
            checked: value === option.value,
            onChange: () => onChange(option.value)
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mvt-choice__label", children: option.label }),
        option.summary && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mvt-choice__summary", children: option.summary }),
        option.detail && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mvt-choice__detail", children: option.detail })
      ] }, option.value)) })
    ] });
  }
  function SectionHeader({ id, title, description, aside }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "mvt-settings__header", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { id, className: "mvt-settings__title", children: title }),
        description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "mvt-settings__subtitle", children: description })
      ] }),
      aside
    ] });
  }

  // src/client/settings/GlassControls.jsx
  var import_jsx_runtime2 = __require("react/jsx-runtime");
  function GlassControls({ t, value, onChange, disabled }) {
    const options = [
      {
        value: "regular",
        label: t("glass.regular"),
        summary: t("glass.regularSummary"),
        detail: t("glass.regularDetail")
      },
      {
        value: "clear",
        label: t("glass.clear"),
        summary: t("glass.clearSummary"),
        detail: t("glass.clearDetail")
      }
    ];
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "mvt-card", "aria-labelledby": "mvt-glass-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "mvt-card__intro", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("h3", { id: "mvt-glass-title", className: "mvt-card__title", children: t("glass.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "mvt-hint", children: t("glass.description") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        SegmentedChoice,
        {
          legend: t("glass.tierLabel"),
          value,
          options,
          onChange,
          disabled
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("p", { className: "mvt-note mvt-note--quiet", children: t("glass.menuNote") })
    ] });
  }

  // src/client/settings/ThemeSwitch.jsx
  var import_jsx_runtime3 = __require("react/jsx-runtime");
  function ThemeSwitch({ t, checked, onChange, disabled = false }) {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
      "section",
      {
        className: `mvt-card mvt-power${checked ? "" : " mvt-power--off"}`,
        "aria-labelledby": "mvt-power-title",
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "mvt-power__copy", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("h3", { id: "mvt-power-title", className: "mvt-card__title", children: "dsh-theme-miravel" }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("p", { id: "mvt-power-description", className: "mvt-hint", children: t("power.description") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "mvt-switch", htmlFor: "mvt-power-toggle", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "mvt-switch__state", "aria-hidden": "true", children: t(checked ? "power.on" : "power.off") }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "input",
              {
                id: "mvt-power-toggle",
                className: "mvt-switch__input",
                type: "checkbox",
                role: "switch",
                checked,
                disabled,
                "aria-labelledby": "mvt-power-title",
                "aria-describedby": "mvt-power-description",
                onChange: (event) => onChange(event.currentTarget.checked)
              }
            )
          ] })
        ]
      }
    );
  }

  // src/client/settings/WallpaperControls.jsx
  var import_react2 = __require("react");
  var import_jsx_runtime4 = __require("react/jsx-runtime");
  var SLOT_DEFINITION = [
    { slot: "light", field: "wallpaperLight", labelKey: "background.slotLight" },
    { slot: "dark", field: "wallpaperDark", labelKey: "background.slotDark" }
  ];
  var ACCEPT = "image/png,image/jpeg,image/webp,image/avif";
  function WallpaperControls({ t, snapshot, controller, colorScheme }) {
    const rid = (0, import_react2.useId)().replace(/:/g, "");
    const inputRefs = { light: (0, import_react2.useRef)(null), dark: (0, import_react2.useRef)(null) };
    const mode = colorScheme === "dark" ? "dark" : "light";
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("section", { className: "mvt-card", "aria-labelledby": "mvt-background-title", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "mvt-card__intro", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h3", { id: "mvt-background-title", className: "mvt-card__title", children: t("background.title") }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "mvt-hint", children: t("background.description") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "mvt-wallpaper-grid", children: SLOT_DEFINITION.map(({ slot, field, labelKey }) => {
        const slotLabel = t(labelKey);
        const state = slotState(slot, snapshot.config, snapshot.availability);
        const requested = snapshot.config[field] === "upload";
        const busy = snapshot.busy[slot] || snapshot.busy.reset;
        const editable = snapshot.writable && !busy;
        const titleId = `mvt-wp-${rid}-${slot}-title`;
        const inputId = `mvt-wp-${rid}-${slot}-file`;
        const previewAlt = t("background.previewAlt", { slot: slotLabel });
        const statusLabel = state.mode === "custom" ? t("background.uploaded") : state.mode === "missing" ? t("background.missing") : t("background.aurora");
        const upgrade = state.mode === "custom" ? t("background.replace") : t("background.upload");
        const uploadLabel = t("background.uploadAria", { slot: slotLabel });
        const removeLabel = t("background.removeAria", { slot: slotLabel });
        return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
          "article",
          {
            className: "mvt-wallpaper-card",
            "aria-labelledby": titleId,
            "aria-busy": busy || void 0,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "mvt-wallpaper-card__head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("h4", { id: titleId, className: "mvt-wallpaper-card__title", children: slotLabel }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { className: `mvt-status mvt-status--${state.mode}`, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "mvt-status__pin", "aria-hidden": "true" }),
                  statusLabel
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                "div",
                {
                  className: "mvt-preview",
                  role: "img",
                  "aria-label": previewAlt,
                  "data-mode": mode,
                  "data-source": state.mode === "custom" ? "custom" : "aurora"
                }
              ),
              state.mode === "missing" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "mvt-note mvt-note--warning", role: "status", children: t("background.missingHint") }),
              state.mode === "aurora" && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "mvt-note mvt-note--quiet", children: t("background.auroraHint") }),
              /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "mvt-wallpaper-card__actions", children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  "input",
                  {
                    ref: inputRefs[slot],
                    id: inputId,
                    className: "mvt-file-input",
                    type: "file",
                    accept: ACCEPT,
                    tabIndex: -1,
                    "aria-hidden": "true",
                    disabled: !editable,
                    onChange: (event) => {
                      const file = event.currentTarget.files?.[0];
                      event.currentTarget.value = "";
                      if (file) void controller.upload(slot, file);
                    }
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("label", { htmlFor: inputId, className: "mvt-visually-hidden", children: uploadLabel }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  Button,
                  {
                    variant: "secondary",
                    disabled: !editable,
                    "aria-label": uploadLabel,
                    "aria-busy": busy || void 0,
                    onClick: () => inputRefs[slot].current?.click(),
                    children: busy ? t("status.busyUpload") : upgrade
                  }
                ),
                requested && /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
                  Button,
                  {
                    variant: "quiet",
                    disabled: !editable,
                    "aria-label": removeLabel,
                    onClick: () => void controller.remove(slot),
                    children: t("background.remove")
                  }
                ),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "mvt-visually-hidden", role: "status", "aria-live": "polite", children: busy ? t("status.busyUpload") : "" })
              ] })
            ]
          },
          slot
        );
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "mvt-note mvt-note--quiet", children: t("background.noUrl") })
    ] });
  }

  // src/client/settings/Section.module.css
  var Section_default = `/*
 * Miravel settings page. Every rule is prefixed mvt- and is mounted by the
 * section itself. Colours come from DSH theme tokens (overridden by this
 * plugin); type, radii and focus affordances stay DSH-owned.
 */
.mvt-settings {
  display: flex;
  flex-direction: column;
  gap: 22px;
  width: 100%;
  min-width: 0;
  padding: 8px 0 24px;
  box-sizing: border-box;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 22px;
}

.mvt-settings__header {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.mvt-settings__title {
  margin: 0 0 -4px;
  font-size: 18px;
  line-height: 28px;
  font-weight: 500;
}

.mvt-settings__subtitle {
  margin: 0;
  max-width: 68ch;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 21px;
}

.mvt-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
  padding: 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
}

.mvt-card__intro {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.mvt-card__title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 22px;
  font-weight: 500;
}

.mvt-hint {
  margin: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}

.mvt-note {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
}

.mvt-note--quiet {
  color: var(--dsw-alias-label-tertiary);
}

.mvt-note--warning {
  color: var(--dsw-alias-state-warn-primary);
  font-weight: 500;
}

.mvt-power {
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px 20px;
}

.mvt-power__copy {
  flex: 1 1 280px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.mvt-switch {
  flex: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  font-size: 12px;
  line-height: 18px;
  user-select: none;
}

.mvt-switch__state {
  font-weight: 500;
}

.mvt-switch__input {
  appearance: none;
  -webkit-appearance: none;
  display: inline-flex;
  align-items: center;
  box-sizing: border-box;
  flex: none;
  width: 32px;
  height: 18px;
  margin: 0;
  padding: 2px;
  border: 1px solid var(--dsw-alias-border-l3);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-interactive-bg-active);
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.mvt-switch__input::before {
  content: '';
  width: 12px;
  height: 12px;
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-label-secondary);
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.mvt-switch__input:checked {
  border-color: var(--dsw-alias-brand-primary);
  background: var(--dsw-alias-brand-primary);
}

.mvt-switch__input:checked::before {
  transform: translateX(14px);
  background: var(--dsw-alias-label-primary-foreground);
}

.mvt-switch__input:focus-visible {
  border-color: var(--dsw-alias-brand-primary);
}

.mvt-switch__input:disabled {
  cursor: not-allowed;
  opacity: 0.52;
}

@media (prefers-reduced-motion: reduce) {
  .mvt-switch__input,
  .mvt-switch__input::before {
    transition: none;
  }
}

.mvt-banner {
  margin: 0;
  padding: 10px 12px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-3);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
}

.mvt-banner--readonly {
  border-color: var(--dsw-alias-state-warn-primary);
}

.mvt-notices {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.mvt-notice {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 8px 6px 12px;
  border: 0.5px solid var(--dsw-alias-state-error-primary);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-state-error-primary);
}

.mvt-notice__text {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  line-height: 20px;
}

.mvt-notice__dismiss {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: var(--dsw-radius-sm);
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  font-size: 18px;
  line-height: 22px;
}

@media (hover: hover) {
  .mvt-notice__dismiss:hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.mvt-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 32px;
  padding: 0 12px;
  border: 0.5px solid transparent;
  border-radius: var(--dsw-radius-md);
  color: var(--dsw-alias-label-primary);
  background: transparent;
  cursor: pointer;
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  white-space: nowrap;
}

.mvt-button--secondary {
  border-color: var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-module-platform);
}

.mvt-button--quiet {
  color: var(--dsw-alias-label-secondary);
}

@media (hover: hover) {
  .mvt-button:hover:not(:disabled) {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}

.mvt-button:disabled {
  cursor: not-allowed;
  opacity: 0.52;
}

.mvt-choice {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}

.mvt-choice__legend {
  margin: 0;
  padding: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}

.mvt-choice__options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
}

.mvt-choice__option {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 12px 14px 12px 38px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
  cursor: pointer;
}

.mvt-choice__option--selected {
  border-color: var(--dsw-alias-appearance-selected-border);
  background: var(--dsw-alias-appearance-selected-fill);
}

.mvt-choice__input {
  position: absolute;
  top: 16px;
  left: 14px;
  width: 16px;
  height: 16px;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
  cursor: inherit;
}

.mvt-choice__label {
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}

.mvt-choice__option--selected .mvt-choice__label {
  color: var(--dsw-alias-brand-primary);
}

.mvt-choice__summary {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}

.mvt-choice__detail {
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
}

.mvt-choice__option:has(.mvt-choice__input:disabled) {
  cursor: not-allowed;
  opacity: 0.55;
}

.mvt-wallpaper-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 12px;
  min-width: 0;
}

.mvt-wallpaper-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding: 12px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-1);
}

.mvt-wallpaper-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-width: 0;
}

.mvt-wallpaper-card__title {
  margin: 0;
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
}

.mvt-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  white-space: nowrap;
}

.mvt-status__pin {
  display: inline-block;
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: var(--dsw-radius-sm);
  background: currentColor;
}

.mvt-status--custom .mvt-status__pin {
  background: var(--dsw-alias-state-success-primary);
}

.mvt-status--aurora .mvt-status__pin {
  background: var(--dsw-alias-brand-primary);
}

.mvt-status--missing {
  color: var(--dsw-alias-state-warn-primary);
}

.mvt-status--missing .mvt-status__pin {
  background: var(--dsw-alias-state-warn-primary);
}

.mvt-preview {
  width: 100%;
  aspect-ratio: 16 / 10;
  box-sizing: border-box;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background-color: var(--dsw-alias-bg-layer-3);
  background-position: center;
  background-size: cover;
  background-repeat: no-repeat;
  overflow: hidden;
}

.mvt-preview[data-mode="light"] {
  background-image: var(--mvt-wp-fill-light);
}

.mvt-preview[data-mode="dark"] {
  background-image: var(--mvt-wp-fill-dark);
}

.mvt-wallpaper-card__actions {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: auto;
}

.mvt-file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  opacity: 0;
  overflow: hidden;
  clip-path: inset(50%);
  pointer-events: none;
}

.mvt-tuning-grid {
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.mvt-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.mvt-field__head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.mvt-field label {
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
}

.mvt-field__value {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
}

.mvt-range {
  width: 100%;
  min-width: 0;
  margin: 0;
  accent-color: var(--dsw-alias-brand-primary);
  cursor: pointer;
}

.mvt-range:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.mvt-reset-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.mvt-reset-actions__current {
  font-variant-numeric: tabular-nums;
}

.mvt-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

@media (max-width: 520px) {
  .mvt-choice__options {
    grid-template-columns: minmax(0, 1fr);
  }

  .mvt-settings {
    gap: 18px;
  }
}
`;

  // src/client/settings/Section.jsx
  var import_jsx_runtime5 = __require("react/jsx-runtime");
  function effectiveScheme(useTheme) {
    if (typeof useTheme !== "function") return "light";
    const value = useTheme((state) => state?.active?.colorScheme);
    return value === "dark" ? "dark" : "light";
  }
  function Section({ t, controller, useTheme }) {
    const snapshot = (0, import_react3.useSyncExternalStore)(controller.subscribe, controller.getSnapshot, controller.getSnapshot);
    const colorScheme = effectiveScheme(useTheme);
    const config = snapshot.config;
    const hasCustom = ["light", "dark"].some((slot) => slotState(slot, config, snapshot.availability).mode === "custom");
    const anyBusy = snapshot.busy.light || snapshot.busy.dark || snapshot.busy.reset;
    const controlsDisabled = !snapshot.writable || anyBusy;
    const washLow = washIsLow(config);
    return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "mvt-settings", "data-mvt-scheme": colorScheme, "aria-busy": anyBusy || void 0, children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("style", { children: Section_default }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        SectionHeader,
        {
          id: "mvt-settings-title",
          title: t("title"),
          description: t("subtitle")
        }
      ),
      snapshot.status === "loading" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "mvt-banner", role: "status", children: t("status.loading") }),
      snapshot.status === "ready" && !snapshot.writable && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "mvt-banner mvt-banner--readonly", role: "status", children: t("status.readOnly") }),
      snapshot.status === "unavailable" && /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "mvt-banner mvt-banner--readonly", role: "status", children: t("status.unavailable") }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(NoticeList, { notices: snapshot.notices, onDismiss: (id) => controller.dismissNotice(id), t }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        ThemeSwitch,
        {
          t,
          checked: config.enabled,
          onChange: (value) => controller.setField("enabled", value),
          disabled: controlsDisabled
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        GlassControls,
        {
          t,
          value: config.glassTier,
          onChange: (value) => controller.setField("glassTier", value),
          disabled: controlsDisabled
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
        WallpaperControls,
        {
          t,
          snapshot,
          controller,
          colorScheme
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "mvt-card", "aria-labelledby": "mvt-tuning-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "mvt-card__intro", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { id: "mvt-tuning-title", className: "mvt-card__title", children: t("blur.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "mvt-hint", children: t("blur.description") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "mvt-tuning-grid", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            RangeControl,
            {
              id: "mvt-blur",
              label: t("blur.title"),
              description: t("blur.description"),
              value: config.wallpaperBlur,
              min: LIMITS.wallpaperBlur.min,
              max: LIMITS.wallpaperBlur.max,
              unit: "px",
              onChange: (value) => controller.setField("wallpaperBlur", value),
              disabled: controlsDisabled || !hasCustom,
              note: !hasCustom ? t("background.auroraHint") : void 0,
              noteTone: "quiet"
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            RangeControl,
            {
              id: "mvt-wash",
              label: t("wash.title"),
              description: `${t("wash.advanced")} \xB7 ${t("wash.description")}`,
              value: config.wallpaperWash,
              min: LIMITS.wallpaperWash.min,
              max: LIMITS.wallpaperWash.max,
              unit: "%",
              onChange: (value) => controller.setField("wallpaperWash", value),
              disabled: controlsDisabled || !hasCustom,
              note: !hasCustom ? t("background.auroraHint") : washLow ? t("wash.warning") : t("wash.recommended"),
              noteTone: hasCustom && washLow ? "warning" : "quiet"
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("section", { className: "mvt-card mvt-card--reset", "aria-labelledby": "mvt-reset-title", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "mvt-card__intro", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h3", { id: "mvt-reset-title", className: "mvt-card__title", children: t("reset.title") }),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { className: "mvt-hint", children: t("reset.description") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "mvt-reset-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
            Button,
            {
              variant: "quiet",
              disabled: controlsDisabled,
              "aria-busy": snapshot.busy.reset || void 0,
              onClick: () => void controller.reset(),
              children: snapshot.busy.reset ? t("reset.busy") : t("reset.button")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("span", { className: "mvt-hint mvt-reset-actions__current", children: [
            config.glassTier,
            " \xB7 ",
            config.wallpaperBlur,
            "px \xB7 ",
            config.wallpaperWash,
            "%"
          ] })
        ] })
      ] })
    ] });
  }

  // locale/zh.json
  var zh_default = {
    meta: {
      title: "\u955C\u5C9A Miravel",
      description: "\u4E3A DeepSeek Harness \u5E26\u6765 Miravel Prism \xB7 Aether \u7684\u51B7\u975B\u8272\u3001\u4E24\u6863\u73BB\u7483\u4E0E\u4EC5\u9650\u4F1A\u8BDD\u5185\u5BB9\u533A\u548C\u53F3\u4FA7 Sidebar \u7684\u672C\u5730\u58C1\u7EB8\u3002",
      detail: "docs/DETAIL.md"
    },
    ui: {
      title: "\u955C\u5C9A Miravel",
      subtitle: "Prism \xB7 Aether\u3002\u53EA\u63D0\u53D6\u8272\u3001\u73BB\u7483\u3001\u80CC\u666F\u4E0E\u53EF\u8BBF\u95EE\u6027\uFF1B\u5B57\u4F53\u3001\u5706\u89D2\u3001\u9634\u5F71\u4E0E\u7126\u70B9\u5168\u90E8\u6CBF\u7528 DSH\u3002",
      "power.description": "\u4E3B\u9898\u603B\u5F00\u5173\uFF0C\u9ED8\u8BA4\u5F00\u542F\u3002\u5173\u95ED\u540E\u7ACB\u5373\u6062\u590D DSH \u539F\u7248\u4E3B\u9898\uFF1B\u73BB\u7483\u6863\u4F4D\u3001\u58C1\u7EB8\u4E0E\u672C\u5730\u6587\u4EF6\u90FD\u4F1A\u4FDD\u7559\uFF0C\u91CD\u65B0\u5F00\u542F\u5373\u53EF\u7EE7\u7EED\u4F7F\u7528\u3002",
      "power.on": "\u5DF2\u5F00\u542F",
      "power.off": "\u5DF2\u5173\u95ED",
      "glass.title": "\u73BB\u7483\u6750\u8D28",
      "glass.description": "\u4F5C\u7528\u4E8E\u8F93\u5165\u5361\u3001\u53F3\u4FA7 Sidebar\u3001\u6A21\u6001\u5BF9\u8BDD\u6846\u3001\u8BA1\u8D39\u5361\u3001\u5BF9\u8BDD\u6C14\u6CE1\u3001\u6539\u52A8\u4E0E\u6587\u4EF6\u5361\u7247\u3001\u53F3\u4FA7\u4E0A\u4E0B\u6587\u9762\u677F\u3001\u9876\u90E8\u83DC\u5355\u680F\u4E0E\u5171\u4EAB\u83DC\u5355\uFF0C\u4EE5\u53CA\u8BBE\u7F6E\u4E2D\u7684\u5361\u7247\u3001\u6587\u672C\u6846\u3001\u4E0B\u62C9\u6846\u548C\u4E2D\u6027\u63A7\u4EF6\uFF1B\u5176\u4F59\u5185\u5BB9\u8868\u9762\u4FDD\u6301\u4E0D\u900F\u660E\u3002",
      "glass.tierLabel": "\u73BB\u7483\u6863\u4F4D",
      "glass.regular": "Regular",
      "glass.clear": "Clear",
      "glass.regularSummary": "28px \xB7 .62 / .52",
      "glass.clearSummary": "22px \xB7 .38 / .28",
      "glass.regularDetail": "\u66F4\u9971\u6EE1\u7684\u51B7\u975B\u5E95\u8272\uFF0C\u9ED8\u8BA4\u3002",
      "glass.clearDetail": "\u66F4\u901A\u900F\u7684\u684C\u9762\uFF0C\u4ECD\u7531\u906E\u7F69\u62A4\u8BFB\u3002",
      "glass.menuNote": "\u83DC\u5355\u3001\u8BBE\u7F6E\u5361\u7247\u4E0E\u8BBE\u7F6E\u63A7\u4EF6\u4F1A\u8DDF\u968F\u9009\u4E2D\u7684\u73BB\u7483\u6863\u4F4D\u3002\u5DE6\u4FA7\u680F\u80CC\u666F\u4FDD\u6301\u5B9E\u8272\u3001\u4E0D\u94FA\u58C1\u7EB8\uFF1B\u53EA\u6709\u5176\u4E0A\u7684\u8BA1\u8D39\u5361\u5355\u72EC\u4F7F\u7528\u73BB\u7483\u3002",
      "background.title": "\u80CC\u666F\u58C1\u7EB8",
      "background.description": "\u6D45\u8272\u4E0E\u6DF1\u8272\u5404\u81EA\u72EC\u7ACB\u3002\u53EA\u94FA\u5728\u4F1A\u8BDD\u5185\u5BB9\u533A\u4E0E\u53F3\u4FA7 Sidebar\uFF1B\u4E0D\u94FA\u5DE6\u4FA7\u680F\u3001\u4F1A\u8BDD header\u3001\u5168\u5C40\u9762\u677F\u6216\u5E95\u90E8\u5DE5\u4F5C\u53F0\u3002",
      "background.slotLight": "\u6D45\u8272",
      "background.slotDark": "\u6DF1\u8272",
      "background.aurora": "\u5185\u7F6E Aurora",
      "background.uploaded": "\u5DF2\u4E0A\u4F20",
      "background.missing": "\u672A\u627E\u5230\u4E0A\u4F20\u6587\u4EF6",
      "background.auroraHint": "Aurora \u5DF2\u662F\u67D4\u5149\uFF0C\u65E0\u9700\u6A21\u7CCA\u6216\u62A4\u8BFB\u8499\u7248\u3002",
      "background.missingHint": "\u672A\u627E\u5230\u8BE5\u69FD\u4F4D\u7684\u6587\u4EF6\uFF0C\u5DF2\u56DE\u9000\u5230 Aurora\u3002\u8BF7\u91CD\u65B0\u4E0A\u4F20\u6216\u79FB\u9664\u3002",
      "background.upload": "\u4E0A\u4F20\u672C\u5730\u56FE\u7247",
      "background.replace": "\u66F4\u6362\u56FE\u7247",
      "background.remove": "\u79FB\u9664",
      "background.noUrl": "\u4EC5\u652F\u6301\u672C\u5730\u4E0A\u4F20\u7684 PNG\u3001JPEG\u3001WebP \u6216 AVIF\uFF0C\u6700\u5927 20 MB\uFF1B\u4E0D\u63A5\u53D7 URL\u3001SVG \u6216 GIF\u3002",
      "background.previewAlt": "{slot}\u58C1\u7EB8\u9884\u89C8",
      "background.cardLabel": "{slot}\u58C1\u7EB8",
      "background.uploadAria": "\u4E3A{slot}\u4E0A\u4F20\u672C\u5730\u56FE\u7247",
      "background.removeAria": "\u79FB\u9664{slot}\u58C1\u7EB8\u5E76\u56DE\u5230 Aurora",
      "background.fileTooLarge": "\u56FE\u7247\u8D85\u8FC7 20 MB\u3002",
      "blur.title": "\u4E3B\u56FE\u6A21\u7CCA",
      "blur.description": "\u53EA\u6539\u53D8\u4E3B\u56FE\u7684\u6A21\u7CCA\uFF1B\u8FB9\u7F18\u6DF7\u8272\u5EF6\u5C55\u56FA\u5B9A\u4E3A 56px\u3002\u62D6\u52A8\u5373\u65F6\u751F\u6548\uFF0C\u4E0D\u91CD\u65B0\u4E0A\u4F20\u6216\u89E3\u7801\u3002",
      "blur.aria": "\u4E3B\u56FE\u6A21\u7CCA\uFF0C\u5355\u4F4D\u50CF\u7D20",
      "wash.title": "\u62A4\u8BFB\u8499\u7248",
      "wash.description": "\u5728\u81EA\u5B9A\u4E49\u58C1\u7EB8\u4E0A\u53E0\u52A0\u51B7\u975B\u8272\u6D17\u7EB1\uFF0C\u4FDD\u8BC1\u6587\u5B57\u5BF9\u6BD4\u5EA6\u3002Aurora \u81EA\u5E26\u67D4\u5149\uFF0C\u4E0D\u53D7\u5F71\u54CD\u3002",
      "wash.advanced": "\u9AD8\u7EA7",
      "wash.warning": "\u53EF\u80FD\u4F4E\u4E8E WCAG AA",
      "wash.recommended": "\u9ED8\u8BA4 86%\uFF1B\u4F4E\u4E8E\u6B64\u503C\u4F1A\u5B9E\u65F6\u63D0\u793A\u5BF9\u6BD4\u5EA6\u98CE\u9669\u3002",
      "wash.aria": "\u62A4\u8BFB\u8499\u7248\u5F3A\u5EA6\uFF0C\u767E\u5206\u6BD4",
      "reset.title": "\u6062\u590D\u9ED8\u8BA4",
      "reset.description": "\u91CD\u65B0\u5F00\u542F\u4E3B\u9898\uFF0C\u56DE\u5230 Regular\u3001Aurora\u300132px \u4E3B\u56FE\u6A21\u7CCA\u4E0E 86% \u62A4\u8BFB\u8499\u7248\uFF0C\u5E76\u5220\u9664\u672C\u5730\u4E0A\u4F20\u6587\u4EF6\u3002",
      "reset.button": "\u6062\u590D\u9ED8\u8BA4",
      "reset.busy": "\u6B63\u5728\u6062\u590D\u2026",
      "status.loading": "\u6B63\u5728\u8BFB\u53D6\u8BBE\u7F6E\u2026",
      "status.readOnly": "\u5F53\u524D\u8BBE\u7F6E\u4E3A\u53EA\u8BFB\uFF1B\u4ECD\u4F1A\u9884\u89C8\u4E3B\u9898\uFF0C\u4F46\u66F4\u6539\u4E0D\u4F1A\u4FDD\u5B58\u3002",
      "status.unavailable": "\u6B64 Host \u672A\u63D0\u4F9B\u8BBE\u7F6E\u8868\u5355\uFF1B\u4E3B\u9898\u4ECD\u4F1A\u4EE5\u9ED8\u8BA4\u503C\u5E94\u7528\u3002",
      "status.busyUpload": "\u6B63\u5728\u5904\u7406\u56FE\u7247\u2026",
      "notice.tooLarge": "\u56FE\u7247\u8D85\u8FC7 20 MB\u3002",
      "notice.unsupported": "\u683C\u5F0F\u4E0D\u652F\u6301\uFF0C\u8BF7\u9009\u62E9 PNG\u3001JPEG\u3001WebP \u6216 AVIF\u3002",
      "notice.decodeFailed": "\u56FE\u7247\u65E0\u6CD5\u89E3\u7801\uFF0C\u5DF2\u56DE\u9000\u5230 Aurora\u3002",
      "notice.uploadFailed": "\u4E0A\u4F20\u5931\u8D25\uFF0C\u5F53\u524D\u80CC\u666F\u672A\u66F4\u6539\u3002",
      "notice.forbidden": "\u6CA1\u6709\u6743\u9650\u6267\u884C\u6B64\u64CD\u4F5C\u3002",
      "notice.saveFailed": "\u4FDD\u5B58\u5931\u8D25\uFF0C\u5DF2\u6062\u590D\u4E0A\u6B21\u4FDD\u5B58\u7684\u8BBE\u7F6E\u3002",
      "notice.removeResidual": "\u5DF2\u5207\u56DE Aurora\uFF0C\u4F46\u65E7\u6587\u4EF6\u53EF\u80FD\u4ECD\u6709\u6B8B\u7559\u3002",
      "notice.resetResidual": "\u5DF2\u6062\u590D\u9ED8\u8BA4\uFF0C\u4F46\u90E8\u5206\u65E7\u6587\u4EF6\u53EF\u80FD\u4ECD\u6709\u6B8B\u7559\u3002",
      "notice.readOnly": "\u5F53\u524D\u914D\u7F6E\u4E3A\u53EA\u8BFB\u3002",
      "notice.invalidValue": "\u503C\u65E0\u6548\uFF0C\u672A\u4FDD\u5B58\u3002",
      "notice.valueClamped": "\u6570\u503C\u8D85\u51FA\u8303\u56F4\uFF0C\u5DF2\u5939\u7D27\u5230\u5141\u8BB8\u533A\u95F4\u3002",
      "notice.dismiss": "\u5173\u95ED\u63D0\u793A",
      "unit.percent": "%"
    }
  };

  // locale/en.json
  var en_default = {
    meta: {
      title: "Miravel",
      description: "Miravel Prism Aether colours, two glass tiers and local wallpapers painted only inside the conversation body and right Sidebar for DeepSeek Harness.",
      detail: "docs/DETAIL.md"
    },
    ui: {
      title: "Miravel",
      subtitle: "Prism \xB7 Aether. Only colour, glass, background and accessibility are extracted; DSH keeps its type, radii, shadows and focus rings.",
      "power.description": "Master switch, on by default. Turning it off immediately restores the original DSH theme; your glass tier, wallpapers and local files are kept for next time.",
      "power.on": "On",
      "power.off": "Off",
      "glass.title": "Glass material",
      "glass.description": "Applies to the composer, right Sidebar, modal dialogs, the cost-meter card, message bubbles, changed/presented file cards, the right context panel, the top menu bar, shared menus, and settings cards, text fields, selects and neutral controls. Other content surfaces stay opaque.",
      "glass.tierLabel": "Glass tier",
      "glass.regular": "Regular",
      "glass.clear": "Clear",
      "glass.regularSummary": "28px \xB7 .62 / .52",
      "glass.clearSummary": "22px \xB7 .38 / .28",
      "glass.regularDetail": "Fuller cool-indigo tint, the default.",
      "glass.clearDetail": "A clearer pane, still protected by the reading veil.",
      "glass.menuNote": "Menus, settings cards and settings controls follow the selected glass tier. The left sidebar background stays solid, with no wallpaper; only the cost-meter card on it gets glass.",
      "background.title": "Background wallpaper",
      "background.description": "Light and dark have independent slots. Wallpaper paints only the conversation body and right Sidebar \u2014 never the left sidebar, conversation header, global panels or bottom workbench.",
      "background.slotLight": "Light",
      "background.slotDark": "Dark",
      "background.aurora": "Built-in Aurora",
      "background.uploaded": "Uploaded",
      "background.missing": "Uploaded file not found",
      "background.auroraHint": "Aurora is already soft; blur and reading veil do not apply.",
      "background.missingHint": "This slot's file was not found, so Aurora is shown. Upload it again or remove the slot.",
      "background.upload": "Upload local image",
      "background.replace": "Replace image",
      "background.remove": "Remove",
      "background.noUrl": "Local PNG, JPEG, WebP or AVIF only, up to 20 MB. No URLs, SVG or GIF.",
      "background.previewAlt": "{slot} wallpaper preview",
      "background.cardLabel": "{slot} wallpaper",
      "background.uploadAria": "Upload a local image for the {slot} wallpaper",
      "background.removeAria": "Remove the {slot} wallpaper and return to Aurora",
      "background.fileTooLarge": "Image is larger than 20 MB.",
      "blur.title": "Main image blur",
      "blur.description": "Changes only the main image blur; the blurred edge extension is fixed at 56px. Live while dragging, with no re-upload or re-decode.",
      "blur.aria": "Main image blur in pixels",
      "wash.title": "Reading veil",
      "wash.description": "Adds a cool-indigo wash over custom wallpaper to protect text contrast. Aurora is already soft and unaffected.",
      "wash.advanced": "Advanced",
      "wash.warning": "May fall below WCAG AA",
      "wash.recommended": "86% is the default; lowering it shows a live contrast warning.",
      "wash.aria": "Reading veil strength as a percentage",
      "reset.title": "Restore defaults",
      "reset.description": "Re-enable the theme, return to Regular, Aurora, 32px main blur and an 86% reading veil, and delete local uploads.",
      "reset.button": "Restore defaults",
      "reset.busy": "Restoring\u2026",
      "status.loading": "Reading settings\u2026",
      "status.readOnly": "Settings are read-only; the theme still previews, but changes will not be saved.",
      "status.unavailable": "This Host exposes no configuration form; the theme still applies with its defaults.",
      "status.busyUpload": "Processing image\u2026",
      "notice.tooLarge": "Image is larger than 20 MB.",
      "notice.unsupported": "Unsupported format. Choose PNG, JPEG, WebP or AVIF.",
      "notice.decodeFailed": "The image could not be decoded; Aurora is shown instead.",
      "notice.uploadFailed": "Upload failed; the current background is unchanged.",
      "notice.forbidden": "You do not have permission to do that.",
      "notice.saveFailed": "Saving failed; the last saved settings were restored.",
      "notice.removeResidual": "Switched back to Aurora, but the old file may still remain.",
      "notice.resetResidual": "Defaults restored, but some old files may still remain.",
      "notice.readOnly": "This configuration is read-only.",
      "notice.invalidValue": "That value is invalid and was not saved.",
      "notice.valueClamped": "The value was out of range and has been clamped.",
      "notice.dismiss": "Dismiss message",
      "unit.percent": "%"
    }
  };

  // src/client/apply.js
  var name = "dsh-theme-miravel";
  var inject = ["theme", "configForms", "slots", "locale"];
  var BOOT_STYLE_MARKER = "/* dsh-theme-miravel:boot */";
  var LOCALE_NS = "dsh-theme-miravel";
  function reducedQueries() {
    if (typeof matchMedia !== "function") return [];
    return [
      matchMedia("(prefers-reduced-transparency: reduce)"),
      matchMedia("(prefers-contrast: more)"),
      matchMedia("(forced-colors: active)")
    ];
  }
  function isReduced(queries) {
    return queries.some((query) => query.matches);
  }
  function removeBootStyles(documentRef) {
    for (const node of [...documentRef.head.querySelectorAll("style")]) {
      if (node.textContent?.includes(BOOT_STYLE_MARKER)) node.remove();
    }
  }
  function apply(ctx) {
    const form = ctx.configForms.get(ENTRY_ID);
    const controller = new ThemeController({ form });
    const t = ctx.locale.bind(LOCALE_NS);
    ctx.effect(() => ctx.locale.register(LOCALE_NS, { zh: zh_default.ui, en: en_default.ui }), "miravel: settings dictionaries");
    ctx.slots.inject("settings.section", () => ctx.slots.register({
      name: "settings.section",
      id: ENTRY_ID,
      order: 25,
      label: () => t("title"),
      locale: LOCALE_NS,
      inject: () => ({ controller })
    }, Section));
    ctx.effect(() => {
      if (typeof document === "undefined") {
        controller.dispose();
        return void 0;
      }
      const style = document.createElement("style");
      style.setAttribute("data-miravel-theme", "");
      document.head.appendChild(style);
      removeBootStyles(document);
      let current = controller.getSnapshot();
      let themeDispose;
      let lastTier = current.config.glassTier;
      let lastEnabled = current.config.enabled;
      const queries = reducedQueries();
      const installOverride = () => {
        themeDispose?.();
        themeDispose = void 0;
        if (current.config.enabled) {
          themeDispose = ctx.theme.overrideTokens(TOKEN_SOURCE, tokensFor(current.config));
        }
      };
      const syncCss = () => {
        current = controller.getSnapshot();
        if (!current.config.enabled) {
          style.textContent = "";
          delete document.documentElement.dataset.mvtTier;
          document.documentElement.removeAttribute("data-mvt-solid");
          return;
        }
        style.textContent = themeCss(current.config, current.availability);
        document.documentElement.dataset.mvtTier = current.config.glassTier;
        document.documentElement.toggleAttribute("data-mvt-solid", isReduced(queries));
      };
      const onConfig = () => {
        const next = controller.getSnapshot();
        const tierChanged = next.config.glassTier !== lastTier;
        const enabledChanged = next.config.enabled !== lastEnabled;
        current = next;
        lastTier = next.config.glassTier;
        lastEnabled = next.config.enabled;
        syncCss();
        if (tierChanged || enabledChanged) installOverride();
      };
      const onAccessibilityChange = () => {
        installOverride();
        syncCss();
      };
      installOverride();
      syncCss();
      const unsubscribe = controller.subscribe(onConfig);
      for (const query of queries) query.addEventListener?.("change", onAccessibilityChange);
      const onWake = () => {
        if (controller.getSnapshot().status === "ready") void controller.refreshAvailability();
      };
      window.addEventListener?.("focus", onWake);
      void controller.refreshAvailability();
      return () => {
        unsubscribe();
        window.removeEventListener?.("focus", onWake);
        for (const query of queries) query.removeEventListener?.("change", onAccessibilityChange);
        themeDispose?.();
        themeDispose = void 0;
        style.remove();
        delete document.documentElement.dataset.mvtTier;
        document.documentElement.removeAttribute("data-mvt-solid");
        controller.dispose();
      };
    }, "miravel: theme CSS, token layer and config subscription");
  }
  return __toCommonJS(index_exports);
})();
return __MVT_PLUGIN__;
} });
