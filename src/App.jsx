import { useEffect, useRef } from 'react'
import portrait from './assets/portrait.webp'
import { posts } from './data/posts'
import { projects } from './data/projects'
import { credits, site, strengths } from './data/site'
import Model from './Model'
import Record from './record/Record'

const cv = import.meta.env.BASE_URL + site.cv
const away = { target: '_blank', rel: 'noreferrer' }

function Nav() {
  return (
    <header className="nav">
      <a href="#top" className="mark">
        {site.mark}
      </a>
      <nav aria-label="Main">
        {[
          ['story', 'Story'],
          ['work', 'Work'],
          ['writing', 'Writing'],
          ['contact', 'Contact'],
        ].map(([id, text]) => (
          <a key={id} href={`#${id}`}>
            {text}
          </a>
        ))}
      </nav>
    </header>
  )
}

function Hero() {
  return (
    <section id="top" data-scene="hero" className="hero">
      <div>
        <h1>
          {site.name} <span>{site.surname}</span>
        </h1>
        <p className="what">{site.what}</p>
        <p className="who">{site.who}</p>
        <p className="actions">
          <a className="button" href="#work">
            See my work
          </a>
          <a className="quiet" href={cv} {...away}>
            Read my CV
          </a>
        </p>
      </div>
    </section>
  )
}

/** The photo in the dark: a lamp stays on the face, and a second pool of light follows the cursor. */
function Portrait() {
  const ref = useRef(null)
  const follow = (e) => {
    const box = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--x', `${e.clientX - box.left}px`)
    ref.current.style.setProperty('--y', `${e.clientY - box.top}px`)
  }
  return (
    <figure ref={ref} className="portrait" onPointerMove={follow}>
      <img src={portrait} alt="" width="980" height="1060" loading="lazy" />
      <img src={portrait} alt={`${site.name} smiling and giving a thumbs up`} width="980" height="1060" loading="lazy" className="lit" />
    </figure>
  )
}

function Story() {
  return (
    <section id="story" data-scene="story" className="story">
      <Portrait />
      <div>
        <h2>Late nights, good music and something to build.</h2>
        <p>
          I grew up in Limpopo, finding my own way and making do with what I had. That habit never left me. Late-night
          listening sessions are where my mind starts wanting to build something.
        </p>
        <p>
          Somewhere between the beats and the books, code became the way I build. Now I study Software Development in
          Pretoria, learning databases, systems design and security by making real things.
        </p>
        <dl>
          {strengths.map(([name, text]) => (
            <div key={name}>
              <dt>{name}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

function Work() {
  return (
    <section id="work" data-scene="work" className="work">
      <div>
        <h2>The record so far</h2>
        {projects.map((p, i) => (
          <article key={p.title} data-track={i}>
            <h3>{p.title}</h3>
            <p className="note">
              Track {i + 1}. {p.note}
            </p>
            {p.image && <img src={p.image} alt={`${p.title}, home page`} width="1280" height="720" loading="lazy" />}
            <p>{p.text}</p>
            <p className="tools">{p.tools}</p>
            {(p.live || p.code) && (
              <p className="actions">
                {p.live && (
                  <a className="quiet" href={p.live} {...away}>
                    Visit the site<span className="sr"> for {p.title}</span>
                  </a>
                )}
                {p.code && (
                  <a className="quiet" href={p.code} {...away}>
                    Read the code<span className="sr"> for {p.title}</span>
                  </a>
                )}
              </p>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}

function Writing() {
  return (
    <section id="writing" data-scene="writing" className="writing">
      <h2>Sleeve notes</h2>
      <p className="lead">Short reflections on decisions in my own code.</p>
      {posts.map((post) => (
        <details key={post.id}>
          <summary>
            <h3>{post.title}</h3>
            <p>{post.summary}</p>
          </summary>
          <div>
            {post.body.map((block) =>
              typeof block === 'string' ? (
                <p key={block}>{block}</p>
              ) : (
                <pre key={block.code} tabIndex={0}>
                  <code>{block.code}</code>
                </pre>
              ),
            )}
            <p>
              <a className="quiet" href={post.link} {...away}>
                Read the code<span className="sr"> behind {post.title}</span>
              </a>
            </p>
          </div>
        </details>
      ))}
    </section>
  )
}

function Credits() {
  return (
    <section data-scene="credits" className="credits" aria-label="Skills and background">
      <dl>
        {credits.map(([role, names]) => (
          <div key={role}>
            <dt>{role}</dt>
            {names.map((n) => (
              <dd key={n}>{n}</dd>
            ))}
          </div>
        ))}
      </dl>
    </section>
  )
}

function Contact() {
  return (
    <section id="contact" data-scene="contact" className="contact">
      <div>
        <h2>Looking for an intern? Write to me.</h2>
        <p className="email">
          <a href={`mailto:${site.email}`}>
            {site.email.split('@')[0]}
            <wbr />@{site.email.split('@')[1]}
          </a>
        </p>
        <p className="actions">
          <a className="button" href={cv} download={site.cv}>
            Download my CV
          </a>
          <a className="quiet" href={cv} {...away}>
            Read it first
          </a>
          <a className="quiet" href={site.linkedin} {...away}>
            LinkedIn
          </a>
          <a className="quiet" href={site.github} {...away}>
            GitHub
          </a>
        </p>
      </div>
      <footer>
        © 2026 {site.name} {site.surname}
      </footer>
    </section>
  )
}

export default function App() {
  // The sections do not exist yet when the browser looks for the #section in a direct link
  useEffect(() => {
    const id = window.location.hash.slice(1)
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Story />
        <Work />
        <Model />
        <Writing />
        <Credits />
        <Contact />
      </main>
      <Record />
    </>
  )
}
