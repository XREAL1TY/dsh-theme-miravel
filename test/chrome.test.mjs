import test from 'node:test'
import assert from 'node:assert/strict'
import { baseThemeCss, glassCss } from '../src/shared/glass.js'
import { bootHeadCss, themeCss } from '../src/shared/boot.js'
import { chromeCss, CONVERSATION_TITLE_SELECTOR } from '../src/shared/chrome.js'
import { DEFAULT_CONFIG } from '../src/shared/config.js'

test('the generated conversation title is hidden in the top header', () => {
  const css = chromeCss()
  assert.equal(CONVERSATION_TITLE_SELECTOR, 'header[data-window-drag] nav[aria-label]')
  assert.ok(css.includes(`${CONVERSATION_TITLE_SELECTOR} { display: none; }`))
  assert.ok(!css.includes('!important'))
  assert.ok(baseThemeCss(DEFAULT_CONFIG).includes(css))
  assert.ok(themeCss(DEFAULT_CONFIG).includes(css))
  assert.ok(bootHeadCss(DEFAULT_CONFIG).includes(css), 'the title stays hidden on first paint too')
})

test('the title trim hides only the breadcrumb, not the title data or theme glass', () => {
  const css = chromeCss()
  assert.doesNotMatch(css, /role="treeitem"|data-row-key|document\.title|#root|\[data-composer-card\]/)
  assert.ok(!glassCss().includes(CONVERSATION_TITLE_SELECTOR), 'glass rules stay free of layout chrome')
})

test('chrome CSS contains no blur or animation side effects', () => {
  const css = chromeCss()
  assert.doesNotMatch(css, /backdrop-filter|animation|transition|filter:/)
})
