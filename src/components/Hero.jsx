import { CONCENTRATION, PERFUMES } from '../data/site.js'

// Desktop: words on the left, bottle on the right (see `slide` in three/scene.js).
// Phones and tablets: the bottle stands in the centre with the words around it.
export default function Hero() {
  return (
    <section id="top" data-scene className="relative h-[150svh]">
      <div data-copy className="sticky top-0 h-svh desk:flex desk:flex-col desk:justify-center desk:px-[5vw]">
        <h1 className="after-intro absolute inset-x-0 top-[19.5svh] px-5 text-center font-display text-[clamp(2.6rem,12vw,4.2rem)] leading-[0.98] wide:top-1/2 wide:flex wide:-translate-y-1/2 wide:justify-between wide:px-[5vw] wide:text-[clamp(2.6rem,5.7vw,4.5rem)] desk:static desk:block desk:translate-y-0 desk:px-0 desk:text-left desk:text-[clamp(3rem,min(6.8vw,15svh),8.5rem)]">
          <span className="block wide:w-[34vw] wide:text-left desk:w-auto">Scents that </span>
          <span className="block wide:w-[34vw] wide:text-right desk:w-auto desk:text-left">stay with you</span>
        </h1>

        <div className="after-intro absolute inset-x-0 bottom-[5svh] flex flex-col items-center gap-5 px-5 text-center wide:flex-row wide:justify-between wide:px-[5vw] wide:text-left desk:static desk:mt-[4svh] desk:flex-col desk:items-start desk:justify-start desk:gap-[4svh] desk:px-0">
          <p className="max-w-[34ch] short:max-w-[26ch] text-base leading-relaxed text-bone/80 desk:text-lg">
            {CONCENTRATION} from a London house of luxury perfumery.
          </p>
          <a
            href={`#${PERFUMES[0].id}`}
            className="border border-gold/70 px-8 py-3.5 text-base text-bone transition-colors duration-300 hover:bg-gold hover:text-black"
          >
            Discover the collection
          </a>
        </div>
      </div>
    </section>
  )
}
