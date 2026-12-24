import { useEffect, useRef, useState } from 'react'

// `load` imports the scene to show, and should be a constant function.
// 3D backdrop, pinned behind the page until the footer arrives. Three.js is loaded on demand so the page text appears first.
export default function Stage({ load, still = '/bottle-still.jpg' }) {
  const canvas = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let stage
    let cancelled = false
    load()
      .then(({ createStage }) => createStage(canvas.current, () => cancelled))
      .then((s) => {
        if (cancelled) s?.dispose()
        else stage = s
      })
      .catch((err) => {
        console.warn('3D scene unavailable, showing the still image.', err)
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      stage?.dispose()
    }
  }, [load])

  return (
    <div className="absolute inset-0" aria-hidden="true">
      <div className="sticky top-0 h-lvh overflow-hidden">
        {failed ? (
          <img src={still} alt="" className="h-full w-full object-cover" />
        ) : (
          // A new canvas per mount: a disposed WebGL context cannot be reused.
          <canvas ref={canvas} className="block h-full w-full" />
        )}
      </div>
    </div>
  )
}
