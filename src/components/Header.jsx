import { MARK, WORD } from '../data/logo.js'
import { PERFUMES, enquireUrl } from '../data/site.js'

// `back` replaces the perfume links with a way back, for pages other than the home page.
export default function Header({ back }) {
  return (
    <header data-header className="pointer-events-none fixed inset-x-0 top-0 z-30">
      <div className="mx-auto grid grid-cols-[1fr_auto_1fr] items-start px-5 pt-5 wide:px-10 wide:pt-7">
        {back ? (
          <a href={back} className="pointer-events-auto justify-self-start pt-2 text-[0.95rem] text-bone/80 transition-colors hover:text-gold">
            Back
          </a>
        ) : (
        <nav aria-label="Perfumes" className="after-intro pointer-events-auto hidden gap-8 pt-2 wide:flex">
          {PERFUMES.map((p) => (
            <a key={p.id} href={`#${p.id}`} className="text-[0.95rem] text-bone/80 transition-colors hover:text-gold">
              {p.name}
            </a>
          ))}
        </nav>
        )}

        <a href={back ? '/' : '#top'} aria-label={back ? 'Sugandha London, home' : 'Sugandha London, back to top'} className="pointer-events-auto col-start-2 flex flex-col items-center">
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

        <a
          href={enquireUrl()}
          target="_blank"
          rel="noreferrer"
          className="after-intro pointer-events-auto col-start-3 justify-self-end pt-2 text-[0.95rem] text-bone/80 transition-colors hover:text-gold"
        >
          Enquire
        </a>
      </div>
    </header>
  )
}
