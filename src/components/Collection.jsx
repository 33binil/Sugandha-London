import { CONCENTRATION, PERFUMES, enquireUrl } from '../data/site.js'

export default function Collection() {
  return (
    <section id="collection" data-scene aria-labelledby="collection-title" className="relative h-[130svh]">
      <div data-copy className="sticky top-0 h-svh">
        <h2
          id="collection-title"
          className="short:sr-only absolute inset-x-0 top-[19svh] text-center font-display text-[clamp(2.4rem,10vw,3.4rem)] leading-none wide:top-[17svh] wide:text-[clamp(1.8rem,min(4vw,7svh),4.5rem)]"
        >
          The collection
        </h2>
        {/* Column centres match COLUMN in three/scene.js, so each name sits under its bottle. */}
        <ul className="absolute bottom-[14svh] left-1/2 grid w-[93vw] -translate-x-1/2 grid-cols-3 wide:bottom-[4.5svh] wide:w-[66vw]">
          {PERFUMES.map((p) => (
            <li key={p.id} className="flex flex-col items-center text-center">
              <h3 className="font-display text-[clamp(1.5rem,6vw,2.6rem)] short:text-xl leading-none uppercase">{p.name}</h3>
              <p className="mt-1.5 short:hidden text-[0.85rem] text-bone/75 wide:text-base">
                {CONCENTRATION}
                <span className="block wide:inline"><span className="hidden wide:inline">, </span>50 ml</span>
              </p>
              <a
                href={enquireUrl(p.name)}
                target="_blank"
                rel="noreferrer"
                aria-label={`Enquire about ${p.name}`}
                className="mt-3 short:mt-0 py-1 text-base text-gold underline decoration-gold/40 underline-offset-[6px] transition-colors hover:decoration-gold"
              >
                Enquire
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
