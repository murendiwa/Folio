import { useEffect, useRef } from 'react'
import { projects } from '../data/projects'
import { site } from '../data/site'
import { startRecord } from './stage'

const label = { name: `${site.name} ${site.surname}`, side: 'A', lines: ['Selected projects', 'Made in Pretoria'] }

/** The record behind the page. Without WebGL 2 the page keeps a plain blue glow. */
export default function Record() {
  const ref = useRef(null)
  useEffect(() => {
    try {
      return startRecord(ref.current, label, projects.length) ?? undefined
    } catch (error) {
      console.error('The record could not be drawn:', error)
    }
  }, [])
  return <canvas ref={ref} className="record" aria-hidden="true" />
}
