import { CONCENTRATION, enquireUrl } from '../data/site.js'

export default function Perfume({ perfume }) {
  return (
    <section id={perfume.id} data-scene aria-labelledby={`${perfume.id}-name`} className="relative h-[170svh]">
      <div
        data-copy
        className="sticky top-0 flex h-svh flex-col justify-end px-5 pb-[4svh] wide:grid wide:grid-cols-[1fr_30vw_1fr] wide:items-center wide:px-[5vw] wide:pb-0"
      >
        <div className="text-center wide:text-left">
          <h2
            id={`${perfume.id}-name`}
            className="font-display text-[clamp(3.4rem,17vw,5rem)] leading-none uppercase wide:-ml-[0.04em] wide:text-[clamp(3rem,7vw,9rem)]"
          >
            {perfume.name}
          </h2>
          <p className="mt-2 text-base text-bone/80 wide:mt-4 wide:text-lg">{CONCENTRATION}, 50 ml</p>
          <a
            href={enquireUrl(perfume.name)}
            target="_blank"
            rel="noreferrer"
            aria-label={`Enquire about ${perfume.name}`}
            className="mt-1 inline-block py-1 text-base text-gold underline decoration-gold/40 underline-offset-[6px] transition-colors hover:decoration-gold wide:mt-4"
          >
            Enquire
          </a>
        </div>

        <dl
          className="mt-5 grid gap-x-4 wide:col-start-3 wide:mt-0 wide:block wide:w-[15rem] wide:justify-self-end"
          style={{ gridTemplateColumns: `repeat(${perfume.notes.length}, minmax(0, 1fr))` }}
        >
          {perfume.notes.map(({ stage, items }) => (
            <div key={stage} className="text-center wide:mb-[3.6svh] wide:text-left wide:last:mb-0">
              <dt className="text-[0.95rem]" style={{ color: perfume.glow }}>
                {stage}
              </dt>
              {items.map((note) => (
                <dd key={note} className="text-[0.95rem] leading-snug wide:font-display wide:text-[clamp(1rem,3.4svh,1.8rem)] wide:leading-[1.2]">
                  {note}
                </dd>
              ))}
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
