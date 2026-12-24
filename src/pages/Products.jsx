import Page, { BUTTON, HEADING, TITLE } from '../components/Page.jsx'
import { CONCENTRATION, CUSTOMISED_PAGE, PERFUMES, enquireUrl } from '../data/site.js'

function Product({ perfume }) {
  return (
    <li id={perfume.id} className="scroll-mt-32">
      <img
        src={`/${perfume.id}.webp`}
        alt={`${perfume.name}, a black bottle with a rounded gloss cap`}
        width="1086"
        height="1448"
        className="h-auto w-full"
      />
      <div className="mt-6 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-[2.4rem] leading-none">{perfume.name}</h2>
        <a
          href={enquireUrl(perfume.name)}
          target="_blank"
          rel="noreferrer"
          aria-label={`Enquire about ${perfume.name}`}
          className="py-1 text-gold underline decoration-gold/40 underline-offset-[6px] transition-colors hover:decoration-gold"
        >
          Enquire
        </a>
      </div>
      <p className="mt-2 text-bone/80">{CONCENTRATION}, 50 ml</p>
      <dl className="mt-5 space-y-2">
        {perfume.notes.map(({ stage, items }, i) => (
          <div key={i} className="grid grid-cols-[4rem_1fr]">
            <dt style={{ color: perfume.glow }}>{stage}</dt>
            <dd>{items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </li>
  )
}

export default function Products() {
  return (
    <Page>
      <h1 className={TITLE}>Products</h1>

      <ul className="mt-10 grid gap-x-[2.5vw] gap-y-16 md:grid-cols-3 wide:mt-14">
        {PERFUMES.map((p) => <Product key={p.id} perfume={p} />)}
      </ul>

      <section className="mt-24 grid items-center gap-10 wide:mt-36 wide:grid-cols-2">
        <img
          src="/miniatures.webp"
          alt="Three slim black spray bottles, labelled Amara, Aranya and Veda"
          width="1092"
          height="1440"
          loading="lazy"
          className="mx-auto h-auto w-full max-w-[30rem]"
        />
        <div className="text-center wide:text-left">
          <h2 className={HEADING}>All three, in miniature</h2>
          <p className="mx-auto mt-5 max-w-[36ch] text-lg leading-relaxed text-bone/80 wide:mx-0">
            Amara, Aranya and Veda in slim spray bottles.
          </p>
          <a href={enquireUrl('the miniatures')} target="_blank" rel="noreferrer" className={`${BUTTON} mt-8`}>
            Enquire
          </a>
        </div>
      </section>

      <section className="mt-24 mb-12 grid items-center gap-10 wide:mt-36 wide:grid-cols-[2fr_3fr]">
        <div className="text-center wide:text-left">
          <h2 className={HEADING}>Customised collection, for you</h2>
          <a href={CUSTOMISED_PAGE} className={`${BUTTON} mt-8`}>Click to view</a>
        </div>
        <img
          src="/customised-wide.webp"
          alt="An amber glass bottle on a gold and black stand, with its tube box and gift bag"
          width="1536"
          height="1024"
          loading="lazy"
          className="order-first h-auto w-full wide:order-none"
        />
      </section>
    </Page>
  )
}
