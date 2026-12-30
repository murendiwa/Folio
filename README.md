# Folio

The second portfolio of Murendiwa Matari, a Software Development student in Pretoria, open to internships.

A vinyl record turns in a dark room. The camera moves around it as you scroll, and the six projects are its six
tracks: the band you are reading lights up. Move the mouse to move the lamp.

## Run it

```bash
npm install
npm run dev
```

## Change the words

| File | What it controls |
| --- | --- |
| `src/data/site.js` | Name, opening lines, strengths, contact links, closing credits |
| `src/data/projects.js` | The tracks. The record draws one band for each |
| `src/data/posts.js` | Sleeve notes |
| `cv/cv.html` | The CV. Print it to PDF (A4, no margins, background graphics on) over `public/Murendiwa-Matari-CV.pdf` |

The label says "Six projects" and so does the heading, so change both in `src/record/Record.jsx` and `src/App.jsx`
if the number changes.

## How it works

React and Vite. The record is one WebGL 2 shader (`src/record/shader.js`) with no 3D library, and the camera
positions for each section are at the top of `src/record/stage.js`. It draws fewer pixels on slow devices, stops in
hidden tabs, and holds still for people who prefer reduced motion. Without WebGL 2 the page keeps a plain red glow.

Every change to `main` is published by GitHub Pages, once Pages is set to "GitHub Actions" in the repository settings.
