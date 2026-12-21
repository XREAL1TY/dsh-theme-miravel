/**
 * User-requested header trim. The generated conversation title remains in
 * history and document metadata; only its top breadcrumb is hidden.
 */
export const CONVERSATION_TITLE_SELECTOR = 'header[data-window-drag] nav[aria-label]'

export function chromeCss() {
  return [
    '/* Requested chrome trim: hide the auto-generated conversation breadcrumb title. */',
    `${CONVERSATION_TITLE_SELECTOR} { display: none; }`,
  ].join('\n')
}
