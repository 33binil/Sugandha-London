import Collection from '../components/Collection.jsx'
import Footer from '../components/Footer.jsx'
import Header from '../components/Header.jsx'
import Hero from '../components/Hero.jsx'
import Perfume from '../components/Perfume.jsx'
import Stage from '../components/Stage.jsx'
import { PERFUMES } from '../data/site.js'
import useCopyFade from '../hooks/useCopyFade.js'
import useSceneScroll from '../hooks/useSceneScroll.js'

export default function Home() {
  useCopyFade()
  useSceneScroll()
  return (
    <>
      <Header />
      <div className="relative">
        <Stage />
        <main className="relative z-10">
          <Hero />
          {PERFUMES.map((p) => (
            <Perfume key={p.id} perfume={p} />
          ))}
          <Collection />
        </main>
      </div>
      <Footer />
    </>
  )
}
