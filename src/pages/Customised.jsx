import Footer from '../components/Footer.jsx'
import Header from '../components/Header.jsx'
import Stage from '../components/Stage.jsx'
import { enquireUrl } from '../data/site.js'
import useCopyFade from '../hooks/useCopyFade.js'
import useSceneScroll from '../hooks/useSceneScroll.js'

const loadScene = () => import('../three/customised.js').then((m) => ({ createStage: m.createCustomisedStage }))

function Scene({ last, children }) {
  return (
    <section data-scene className={`relative ${last ? 'h-[130svh]' : 'h-[170svh]'}`}>
      <div data-copy className="sticky top-0 h-svh">{children}</div>
    </section>
  )
}

// The words stand either side of the bottle on wide screens, and stack on tall ones.
const SPLIT = 'absolute inset-x-0 px-5 text-center font-display text-[clamp(2.6rem,12vw,4.2rem)] leading-[1.02] wide:top-1/2 wide:flex wide:-translate-y-1/2 wide:justify-between wide:px-[5vw] wide:text-[clamp(2.8rem,5.4vw,6.5rem)]'

export default function Customised() {
  useCopyFade()
  useSceneScroll()
  return (
    <>
      <Header back="/#customised" />
      <div className="relative">
        <Stage load={loadScene} still="/customised-tall.webp" />
        <main className="relative z-10">
          <Scene>
            <h1 className={`${SPLIT} top-[17svh]`}>
              <span className="block wide:w-[32vw] wide:text-left">Made </span>
              <span className="block wide:w-[32vw] wide:text-right">for you</span>
            </h1>
          </Scene>
          <Scene>
            <h2 className="absolute inset-x-0 bottom-[7svh] px-5 text-center font-display text-[clamp(2.6rem,12vw,4.2rem)] leading-[1.02] wide:top-1/2 wide:bottom-auto wide:-translate-y-1/2 wide:px-[5vw] wide:text-left wide:text-[clamp(2.8rem,5.4vw,6.5rem)]">
              <span className="block">Customised </span>
              <span className="block">fragrance</span>
            </h2>
          </Scene>
          <Scene>
            <h2 className={`${SPLIT} bottom-[7svh] wide:bottom-auto`}>
              <span className="block wide:w-[30vw] wide:text-left">Your notes. </span>
              <span className="block wide:w-[30vw] wide:text-right">Your scent.</span>
            </h2>
          </Scene>
          <Scene last>
            <h2 className="absolute inset-x-0 top-[17svh] px-5 text-center font-display text-[clamp(2.4rem,10.5vw,4rem)] leading-[1.02] short:sr-only wide:top-[15svh] wide:text-[clamp(2rem,min(4.4vw,8svh),5rem)]">
              Elegant. Timeless.
            </h2>
            <div className="absolute inset-x-0 bottom-[4.5svh] text-center">
              <a
                href={enquireUrl('a customised fragrance')}
                target="_blank"
                rel="noreferrer"
                className="inline-block border border-gold bg-gold px-10 py-3.5 text-base text-black transition-colors duration-300 hover:bg-transparent hover:text-bone"
              >
                Create yours
              </a>
            </div>
          </Scene>
        </main>
      </div>
      <Footer />
    </>
  )
}
