# Folio

The second portfolio of Murendiwa Matari, a Software Development student in Pretoria, open to internships.

A vinyl record turns in a dark room. The camera moves around it as you scroll, and each project is a track:
the band you are reading lights up. Move the mouse to move the lamp.

## Run it

```bash
npm install
npm run dev
```

## Change the words

| File | What it controls |
| --- | --- |
| `src/data/site.js` | Name, opening lines, strengths, contact links, 3D model, closing credits |
| `src/data/projects.js` | The tracks. The record draws one band for each |
| `src/data/posts.js` | Sleeve notes |
| `cv/cv.html` | The CV. Print it to PDF (A4, no margins, background graphics on) over `public/Murendiwa-Matari-CV.pdf` |

To add a project, add an entry to `src/data/projects.js`. The record cuts a new track for it.

To show the 3D model, put a `.glb` file (or a picture) in `public` and write its name in `model.file` in
`src/data/site.js`. SketchUp, Blender and most architecture tools can export `.glb`, some with a plugin. Keep it
under about 20 MB so it loads quickly on phones.

## How it works

React and Vite. The record is one WebGL 2 shader (`src/record/shader.js`) with no 3D library, and the camera
positions for each section are at the top of `src/record/stage.js`. It draws fewer pixels on slow devices, stops in
hidden tabs, and holds still for people who prefer reduced motion. Without WebGL 2 the page keeps a plain blue glow.

Every change to `main` is published by GitHub Pages, once Pages is set to "GitHub Actions" in the repository settings.
