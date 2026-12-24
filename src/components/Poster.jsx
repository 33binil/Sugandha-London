import { CUSTOMISED_PAGE } from '../data/site.js'

// Full-screen invitation to the customised page. The photographs are the client's own.
export default function Poster() {
  return (
    <section id="customised" data-scene aria-labelledby="customised-title" className="relative h-lvh">
      <div data-copy className="relative h-full overflow-hidden bg-ink">
        <picture>
          <source media="(min-width: 768px) and (min-aspect-ratio: 11/10)" srcSet="/customised-wide.webp" />
          <img
            src="/customised-tall.webp"
            alt="An amber glass bottle on a gold and black stand, with its tube box and gift bag"
            className="poster-photo"
          />
        </picture>
        <div className="absolute inset-0 bg-linear-to-b from-ink/75 via-transparent via-25% to-transparent wide:hidden" />
        <div className="absolute inset-x-0 bottom-0 h-[58%] bg-linear-to-t from-ink from-35% to-transparent wide:hidden" />

        <div className="absolute inset-x-0 top-0 flex h-svh flex-col items-center justify-end px-5 pb-[7svh] text-center wide:items-start wide:justify-center wide:px-[5vw] wide:pb-0 wide:text-left">
          <h2
            id="customised-title"
            className="font-display text-[clamp(2.5rem,11.5vw,4.5rem)] leading-[0.98] wide:text-[clamp(2.4rem,min(4.6vw,12svh),6rem)]"
          >
            <span className="block">Customised </span>
            <span className="block">collection, </span>
            <span className="block">for you</span>
          </h2>
          <a
            href={CUSTOMISED_PAGE}
            className="mt-7 border border-gold bg-gold px-9 py-3.5 text-base text-black transition-colors duration-300 hover:bg-transparent hover:text-bone wide:mt-[5svh]"
          >
            Click to view
          </a>
        </div>
      </div>
    </section>
  )
}
