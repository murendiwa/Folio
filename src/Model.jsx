import { useEffect, useRef, useState } from 'react'
import { model } from './data/site'

const isModel = /\.(glb|gltf)$/i.test(model.file)
const src = import.meta.env.BASE_URL + model.file
const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The 3D model. The viewer is a large download, so it is fetched only when a visitor gets close. */
export default function Model() {
  const ref = useRef(null)
  const [state, setState] = useState('waiting')

  useEffect(() => {
    if (!isModel) return
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        import('@google/model-viewer').then(
          () => setState('ready'),
          () => setState('failed'),
        )
      },
      { rootMargin: '600px' },
    )
    near.observe(ref.current)
    return () => near.disconnect()
  }, [])

  return (
    <section id="model" data-scene="model" className="model">
      <div>
        <h2>{model.title}</h2>
        <p>{model.text}</p>
        {isModel && state === 'ready' && <p>Drag to turn it.</p>}
      </div>
      <figure ref={ref}>
        {!model.file && <p className="soon">3D model coming soon</p>}
        {model.file && !isModel && <img src={src} alt={model.alt} loading="lazy" />}
        {isModel && state === 'waiting' && <p className="soon">Loading the model</p>}
        {state === 'failed' && <p className="soon">The model could not be loaded</p>}
        {state === 'ready' && (
          <model-viewer
            src={src}
            alt={model.alt}
            camera-controls=""
            auto-rotate={still ? undefined : ''}
            touch-action="pan-y"
            interaction-prompt="none"
            shadow-intensity="1"
            exposure="0.7"
            onerror={() => setState('failed')}
          />
        )}
      </figure>
    </section>
  )
}
