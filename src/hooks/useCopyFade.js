import { useEffect } from 'react'

// Fades each section's text out as the next one arrives, so two never overlap on the bottle.
export default function useCopyFade() {
  useEffect(() => {
    const items = [...document.querySelectorAll('[data-copy]')].map((el) => ({ el, section: el.parentElement }))
    const header = document.querySelector('[data-header]')
    let frame = 0
    const update = () => {
      frame = 0
      const vh = window.innerHeight
      items.forEach(({ el, section }, i) => {
        const { top, bottom } = section.getBoundingClientRect()
        const entering = i === 0 ? 0 : Math.max(0, top / vh)
        const leaving = i === items.length - 1 ? 0 : Math.max(0, 1 - bottom / vh)
        const away = Math.max(entering, leaving)
        el.style.opacity = String(Math.max(0, 1 - away * 2.4))
        el.style.setProperty('--away', away.toFixed(3)) // for text that also moves, see .rise
      })
      // The header steps aside once the footer starts to push the line-up away.
      const past = vh - items.at(-1).section.getBoundingClientRect().bottom
      const shown = Math.min(1, Math.max(0, 1 - past / 40))
      header.style.opacity = String(shown)
      header.style.visibility = shown ? '' : 'hidden'
    }
    const request = () => { frame ||= requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])
}
