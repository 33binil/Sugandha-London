import { useEffect } from 'react'
import Footer from '../components/Footer.jsx'
import Header from '../components/Header.jsx'
import Hero from '../components/Hero.jsx'
import Perfume from '../components/Perfume.jsx'
import Poster from '../components/Poster.jsx'
import Stage from '../components/Stage.jsx'
import { PERFUMES } from '../data/site.js'
import useCopyFade from '../hooks/useCopyFade.js'
import useSceneScroll from '../hooks/useSceneScroll.js'

const loadScene = () => import('../three/scene.js')

export default function Home() {
  useCopyFade()
  useSceneScroll()

  // The browser looks for the section in the address before React has drawn it, so go there now.
  useEffect(() => {
    const [entry] = performance.getEntriesByType('navigation')
    if (location.hash && entry?.type === 'navigate') {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    }
  }, [])

  return (
    <>
      <Header />
      <div className="relative">
        <Stage load={loadScene} />
        <main className="relative z-10">
          <Hero />
          {PERFUMES.map((p) => (
            <Perfume key={p.id} perfume={p} />
          ))}
          <Poster />
        </main>
      </div>
      <Footer />
    </>
  )
}
