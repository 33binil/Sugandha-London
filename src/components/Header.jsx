import { MARK, WORD } from '../data/logo.js'
import { PERFUMES, enquireUrl } from '../data/site.js'
import Menu from './Menu.jsx'

const LINK = 'pt-2 text-[0.95rem] text-bone/80 transition-colors hover:text-gold'

function PerfumeLinks({ className }) {
  return (
    <nav aria-label="Perfumes" className={`pointer-events-auto ${className}`}>
      {PERFUMES.map((p) => (
        <a key={p.id} href={`#${p.id}`} className="text-[0.95rem] text-bone/80 transition-colors hover:text-gold">{p.name}</a>
      ))}
    </nav>
  )
}

// menu:  show the site menu only. Otherwise the perfume names stand beside a menu button.
// back:  address of a Back link, for the customised page.
// solid: black bar behind the header, for pages that scroll under it.
export default function Header({ menu, back, solid }) {
  const home = !back && !solid
  return (
    <header data-header className={`pointer-events-none fixed inset-x-0 top-0 z-30 ${solid ? 'bg-ink pb-4' : ''}`}>
      <div className="mx-auto grid grid-cols-[1fr_auto_1fr] items-start px-5 pt-5 wide:px-10 wide:pt-7">
        {back ? (
          <>
            <a href={back} className={`${LINK} pointer-events-auto hidden justify-self-start wide:block`}>Back</a>
            <Menu compact className="justify-self-start wide:hidden" />
          </>
        ) : menu ? (
          <Menu key="links" className={`justify-self-start ${home ? 'wide:menu-in' : ''}`} />
        ) : (
          <div key="names" className="after-intro flex items-start gap-6 lg:gap-8">
            <Menu compact className="wide:-mt-1" />
            <PerfumeLinks className="hidden gap-4 pt-2 lg:gap-8 wide:flex" />
          </div>
        )}

        <a
          href={home ? '#top' : '/'}
          aria-label={home ? 'Sugandha London, back to top' : 'Sugandha London, home'}
          className="pointer-events-auto col-start-2 flex flex-col items-center"
        >
          <span className="brand block">
            <svg viewBox={`-4 -4 ${MARK.w + 8} ${MARK.h + 8}`} className="h-9 w-auto wide:h-11" aria-hidden="true">
              <path className="brand-fill" d={MARK.d} fill="currentColor" fillRule="evenodd" />
              <path className="brand-line" d={MARK.d} pathLength="1" />
            </svg>
          </span>
          <svg viewBox={`0 0 ${WORD.w} ${WORD.h}`} className="brand-word mt-1.5 short:hidden h-6 w-auto wide:h-7" aria-hidden="true">
            <path d={WORD.d} fill="currentColor" fillRule="evenodd" />
          </svg>
        </a>

        {back ? (
          <>
            <Menu className="col-start-3 hidden justify-self-end wide:block" />
            <a href={back} className={`${LINK} pointer-events-auto col-start-3 justify-self-end wide:hidden`}>Back</a>
          </>
        ) : (
          <a
            href={enquireUrl()}
            target="_blank"
            rel="noreferrer"
            className={`${LINK} after-intro pointer-events-auto col-start-3 justify-self-end`}
          >
            Enquire
          </a>
        )}
      </div>

      {/* Tall screens have no room beside the logo, so the names stand under it. */}
      {home && !menu && <PerfumeLinks className="after-intro mt-3 flex justify-center gap-8 wide:hidden" />}
    </header>
  )
}
