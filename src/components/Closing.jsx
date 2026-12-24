import { PRODUCTS_PAGE, enquireUrl } from '../data/site.js'

// Last screen of the home page. The lines rise into place as it scrolls in (see .rise in index.css).
export default function Closing() {
  const button = 'min-w-44 border border-gold px-9 py-3.5 text-center text-base transition-colors duration-300'
  return (
    <section id="buy" data-scene aria-labelledby="buy-title" className="relative h-svh">
      <div data-copy className="flex h-full flex-col items-center justify-center px-5 pt-16 text-center">
        <h2
          id="buy-title"
          className="font-display text-[clamp(2.8rem,12.5vw,4.6rem)] leading-[1] wide:text-[clamp(2.6rem,min(6.6vw,14svh),8rem)]"
        >
          <span className="rise block">Find the scent </span>
          <span className="rise block [--lag:1.6]">that stays with you</span>
        </h2>
        <p className="rise mt-6 max-w-[38ch] text-balance text-lg leading-relaxed text-bone/85 [--lag:2.2] short:mt-3">
          Amara, Veda and Aranya are ready to choose. For a customised fragrance, talk to us.
        </p>
        <div className="rise mt-9 flex flex-wrap justify-center gap-4 [--lag:2.8] short:mt-5">
          <a href={PRODUCTS_PAGE} className={`${button} bg-gold text-black hover:bg-transparent hover:text-bone`}>
            Buy now
          </a>
          <a
            href={enquireUrl()}
            target="_blank"
            rel="noreferrer"
            className={`${button} text-bone hover:bg-gold hover:text-black`}
          >
            Enquire
          </a>
        </div>
      </div>
    </section>
  )
}
