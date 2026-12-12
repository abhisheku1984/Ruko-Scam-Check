import '@testing-library/dom'
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// Minimal browser APIs the app touches that jsdom does not implement.
class FakeUtterance {
  text: string
  lang = ''
  rate = 1
  pitch = 1
  volume = 1
  voice: unknown = null
  onstart: (() => void) | null = null
  onend: (() => void) | null = null
  onerror: (() => void) | null = null
  onboundary: (() => void) | null = null
  constructor(text: string) {
    this.text = text
  }
}
;(globalThis as unknown as { SpeechSynthesisUtterance: unknown }).SpeechSynthesisUtterance = FakeUtterance

Object.defineProperty(window, 'speechSynthesis', {
  configurable: true,
  value: {
    speaking: false,
    getVoices: () => [
      { name: 'Google हिन्दी', lang: 'hi-IN', localService: false, default: true },
      { name: 'Google UK English', lang: 'en-IN', localService: false, default: false },
    ],
    speak: (u: FakeUtterance) => {
      u.onstart?.()
      setTimeout(() => u.onend?.(), 5)
    },
    cancel: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  },
})

Object.defineProperty(Element.prototype, 'scrollIntoView', { value: () => {}, writable: true })
Object.defineProperty(HTMLElement.prototype, 'scrollTo', { value: () => {}, writable: true })

afterEach(() => cleanup())

// framer-motion's whileInView needs IntersectionObserver
class FakeIntersectionObserver {
  root = null
  rootMargin = ''
  thresholds: number[] = []
  private cb: IntersectionObserverCallback
  constructor(cb: IntersectionObserverCallback) {
    this.cb = cb
  }
  observe(el: Element) {
    // Immediately report "in view" so whileInView animations settle
    this.cb([{ isIntersecting: true, target: el } as unknown as IntersectionObserverEntry], this as unknown as IntersectionObserver)
  }
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
;(globalThis as unknown as { IntersectionObserver: unknown }).IntersectionObserver = FakeIntersectionObserver

// motion needs matchMedia for reduced-motion detection
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    }),
  })
}
