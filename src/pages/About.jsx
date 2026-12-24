import Page, { BUTTON, HEADING, TITLE } from '../components/Page.jsx'
import { MARK } from '../data/logo.js'
import { TEAM } from '../data/site.js'

// Sample cards show the layout while working on localhost. They never reach the published site.
const SAMPLE = import.meta.env.DEV ? Array(3).fill({ name: 'Full name', role: 'Role' }) : []
const team = TEAM.length ? TEAM : SAMPLE

function Member({ name, role, photo }) {
  return (
    <li>
      {photo ? (
        <img src={photo} alt="" loading="lazy" className="aspect-[4/5] w-full object-cover" />
      ) : (
        <div className="flex aspect-[4/5] w-full items-center justify-center bg-[#15120d] text-gold/40">
          <svg viewBox={`0 0 ${MARK.w} ${MARK.h}`} className="w-1/4" aria-hidden="true">
            <path d={MARK.d} fill="currentColor" fillRule="evenodd" />
          </svg>
        </div>
      )}
      <h3 className="mt-5 font-display text-[1.9rem] leading-none">{name}</h3>
      <p className="mt-2 text-bone/80">{role}</p>
    </li>
  )
}

export default function About() {
  return (
    <Page>
      <section className="grid items-center gap-12 wide:grid-cols-[3fr_2fr] wide:gap-[5vw]">
        <div>
          <h1 className={TITLE}>A London house of luxury perfumery</h1>
          <div className="mt-8 max-w-[46ch] space-y-5 text-lg leading-relaxed text-bone/85">
            <p>
              Sugandha is the Sanskrit word for fragrance. It is our name, and the lotus is our mark.
            </p>
            <p>
              We make three perfumes, Amara, Veda and Aranya, and customised fragrance for those who want
              a scent of their own.
            </p>
          </div>
          <a href="/products/" className={`${BUTTON} mt-10`}>See the products</a>
        </div>
        <img
          src="/london.webp"
          alt="Amara on a lit marble plinth, with Big Ben in the arched window behind"
          width="941"
          height="1672"
          className="h-auto w-full wide:max-h-[calc(100svh-12rem)] wide:object-cover wide:object-[50%_45%]"
        />
      </section>

      {team.length > 0 && (
        <section id="team" className="mt-24 mb-12 scroll-mt-32 wide:mt-36">
          <h2 className={HEADING}>The team</h2>
          <ul className="mt-10 grid grid-cols-1 gap-x-[2.5vw] gap-y-12 sm:grid-cols-2 md:grid-cols-3">
            {team.map((m, i) => <Member key={i} {...m} />)}
          </ul>
        </section>
      )}
    </Page>
  )
}
