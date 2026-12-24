import { useRef } from 'react'
import { MENU } from '../data/site.js'

const LINK = 'text-[0.95rem] text-bone/80 transition-colors hover:text-gold aria-[current]:text-gold'

const isHere = (href) => location.pathname.replace(/index\.html$/, '') === href
// On the home page, Home scrolls up instead of loading the page again.
const target = (href) => (href === '/' && isHere('/') ? '#top' : href)
const current = (href) => (isHere(href) ? 'page' : undefined)

function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" className="size-7" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

// Tall screens: a three-line button that opens the menu over the whole screen.
// Wide screens: a row of links, or with `compact` the same button, opening a panel on the left.
export default function Menu({ compact, className = '' }) {
  const sheet = useRef(null)
  const close = () => sheet.current.close()
  const button = '-ml-2 flex min-h-11 min-w-11 cursor-pointer items-center gap-2 px-2 text-bone/80 transition-colors hover:text-gold'

  return (
    <div className={`pointer-events-auto ${className}`}>
      {!compact && (
        <nav aria-label="Main" className="hidden gap-4 pt-2 whitespace-nowrap lg:gap-8 wide:flex">
          {MENU.map(({ label, href }) => (
            <a key={href} href={target(href)} aria-current={current(href)} className={LINK}>{label}</a>
          ))}
        </nav>
      )}

      <button type="button" aria-label="Menu" onClick={() => sheet.current.showModal()} className={`${button} ${compact ? '' : 'wide:hidden'}`}>
        <Icon d="M3 6.5h18M3 12h18M3 17.5h18" />
        <span className="hidden text-[0.95rem] lg:wide:inline">Menu</span>
      </button>

      <dialog
        ref={sheet}
        aria-label="Menu"
        // A click beside the panel closes it.
        onClick={(e) => { if (e.clientX > sheet.current.getBoundingClientRect().right) close() }}
        className={`menu-sheet fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-ink text-bone backdrop:bg-black/70 wide:w-[24rem] ${compact ? '' : 'wide:hidden'}`}
      >
        <button type="button" aria-label="Close menu" onClick={close} className={`${button} absolute top-4 left-5 wide:top-6 wide:left-10`}>
          <Icon d="M5 5l14 14M19 5L5 19" />
        </button>
        <nav aria-label="Main" className="flex h-full flex-col items-center justify-center gap-7 wide:items-start wide:px-10 short:gap-4">
          {MENU.map(({ label, href }) => (
            <a
              key={href}
              href={target(href)}
              onClick={close}
              aria-current={current(href)}
              className="font-display text-[clamp(2.4rem,11vw,4rem)] leading-none transition-colors hover:text-gold aria-[current]:text-gold wide:text-[2.6rem]"
            >
              {label}
            </a>
          ))}
        </nav>
      </dialog>
    </div>
  )
}
