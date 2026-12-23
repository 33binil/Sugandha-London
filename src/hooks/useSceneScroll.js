import { useEffect } from 'react'

const GLIDE = 1300 // ms from one bottle to the next
const SWIPE = 18 // px of finger travel that counts as a swipe
const PAUSE = 160 // ms without wheel events that ends a gesture

const KEYS = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }

// Resting places, top to bottom. Between `top` and `end` a scene is complete and nothing moves.
function restingPlaces() {
  const max = document.documentElement.scrollHeight - innerHeight
  const stops = [...document.querySelectorAll('[data-scene]')].map((el) => {
    const top = el.getBoundingClientRect().top + scrollY
    return { top, end: Math.max(top, top + el.offsetHeight - innerHeight) }
  })
  return [...stops, { top: max, end: max }] // the footer
}

function route(dir) {
  const stops = restingPlaces()
  const y = scrollY
  const here = stops.find((s) => y >= s.top - 2 && y <= s.end + 2)
  const next = dir > 0 ? stops.find((s) => s.top > y + 2) : stops.findLast((s) => s.end < y - 2)
  if (!next) return null
  // Start from the edge of the current scene: it looks the same there, and the bottle responds at once.
  return dir > 0 ? { from: here ? here.end : y, to: next.top } : { from: here ? here.top : y, to: next.end }
}

// One scroll, swipe or key press carries the page on until the next bottle is completely in view.
export default function useSceneScroll() {
  useEffect(() => {
    // With reduced motion the page scrolls normally.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let frame = 0
    const moveTo = (y) => scrollTo({ top: y, behavior: 'instant' })
    const zoomed = () => (window.visualViewport?.scale ?? 1) > 1.01

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    // Returns false when there is nowhere further to go.
    const step = (dir) => {
      if (frame) return true
      const path = route(dir)
      if (!path) return false
      const start = performance.now()
      const tick = (now) => {
        const t = Math.min(1, Math.max(0, (now - start) / GLIDE))
        moveTo(path.from + (path.to - path.from) * (0.5 - Math.cos(Math.PI * t) / 2))
        frame = t < 1 ? requestAnimationFrame(tick) : 0
      }
      frame = requestAnimationFrame(tick)
      return true
    }

    // Trackpads keep sending events after the fingers lift. Those fade out, so only a pause,
    // a change of direction or a clear jump in strength counts as a new scroll.
    let last = { time: -Infinity, size: 0, dir: 0 }
    const onWheel = (e) => {
      if (e.ctrlKey || zoomed() || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      e.preventDefault()
      const now = performance.now()
      const size = Math.abs(e.deltaY)
      const dir = Math.sign(e.deltaY)
      const fresh = now - last.time > PAUSE || dir !== last.dir || size > last.size * 1.5 + 8
      last = { time: now, size, dir }
      if (fresh) step(dir)
    }

    let touch = null
    const onTouchStart = (e) => {
      touch = e.touches.length === 1 && !zoomed() ? { y: e.touches[0].clientY, done: false } : null
    }
    const onTouchMove = (e) => {
      if (!touch) return
      const dy = touch.y - e.touches[0].clientY
      // Leaves pull-to-refresh alone at the very top.
      if (!touch.done && !frame && dy && !route(Math.sign(dy))) return
      if (e.cancelable) e.preventDefault()
      if (!touch.done && Math.abs(dy) > SWIPE) {
        touch.done = true
        step(Math.sign(dy))
      }
    }

    const onKey = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return
      const dir = e.key === ' ' ? (e.shiftKey ? -1 : 1) : KEYS[e.key]
      if (dir) {
        e.preventDefault()
        if (!e.repeat) step(dir)
      } else if (e.key === 'Home' || e.key === 'End' || e.key === 'Tab') stop()
    }

    // Menu links jump straight to their section.
    const onClick = (e) => { if (e.target.closest?.('a[href^="#"]')) stop() }

    const active = { passive: false }
    addEventListener('wheel', onWheel, active)
    addEventListener('touchstart', onTouchStart, { passive: true })
    addEventListener('touchmove', onTouchMove, active)
    addEventListener('keydown', onKey)
    addEventListener('click', onClick)
    return () => {
      stop()
      removeEventListener('wheel', onWheel)
      removeEventListener('touchstart', onTouchStart)
      removeEventListener('touchmove', onTouchMove)
      removeEventListener('keydown', onKey)
      removeEventListener('click', onClick)
    }
  }, [])
}
