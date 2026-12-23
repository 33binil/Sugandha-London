import { CONCENTRATION, PERFUMES } from '../data/site.js'

export default function Hero() {
  return (
    <section id="top" data-scene className="relative h-[150svh]">
      <div data-copy className="sticky top-0 h-svh">
        {/* The bottle stands between the two halves of the line. */}
        <h1 className="after-intro absolute inset-x-0 top-[17svh] px-5 text-center font-display text-[clamp(2.6rem,12vw,4.2rem)] leading-[0.98] wide:top-1/2 wide:flex wide:-translate-y-1/2 wide:justify-between wide:px-[5vw] wide:text-[clamp(3rem,5.9vw,7rem)]">
          <span className="block wide:w-[34vw] wide:text-left">Scents that </span>
          <span className="block wide:w-[34vw] wide:text-right">stay with you</span>
        </h1>

        <div className="after-intro absolute inset-x-0 bottom-[5svh] flex flex-col items-center gap-5 px-5 text-center wide:flex-row wide:justify-between wide:px-[5vw] wide:text-left">
          <p className="max-w-[34ch] short:max-w-[26ch] text-base leading-relaxed text-bone/80">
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
