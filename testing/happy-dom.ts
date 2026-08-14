import { GlobalRegistrator } from '@happy-dom/global-registrator'

// Gives `bun test` a DOM, so component behaviour can be tested rather than
// only the pure functions underneath it.
GlobalRegistrator.register({ url: 'http://localhost/' })

/*
 * happy-dom has no layout engine, so every element measures 0 by 0 and Recharts
 * refuses to draw, warning on every render. Reporting a fixed size lets charts
 * render in tests. It says nothing about real layout, which the browser does.
 */
const SIZE = { width: 800, height: 300 }

for (const [property, value] of [
  ['offsetWidth', SIZE.width],
  ['offsetHeight', SIZE.height],
  ['clientWidth', SIZE.width],
  ['clientHeight', SIZE.height],
] as const) {
  Object.defineProperty(HTMLElement.prototype, property, {
    configurable: true,
    get: () => value,
  })
}

const originalRect = Element.prototype.getBoundingClientRect
Element.prototype.getBoundingClientRect = function getBoundingClientRect(this: Element) {
  const rect = originalRect.call(this)
  return {
    ...rect,
    width: rect.width || SIZE.width,
    height: rect.height || SIZE.height,
    right: rect.right || SIZE.width,
    bottom: rect.bottom || SIZE.height,
    toJSON: rect.toJSON,
  } as DOMRect
}
