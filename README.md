# Jerry Hou · JH-4A48

This branch contains the V0.2 scroll-driven portfolio. The original public site remains in `docs/`. The conceptual model enlarges the die and exaggerates the layer spacing to make each stage visible. The layouts are illustrative and independent of any employer design.

## 3D prototype

Open `preview/JH-4A48.html` directly in a browser. The file embeds the code, textures and font. No network connection is required for the model. The QR code points to Jerry's LinkedIn profile.

- Drag or use the arrow keys to rotate. Pinch or use + and − to zoom. Home resets the view.
- Scroll normally or choose **Explore silicon** to lift the lid. Scroll back to reverse the animation. The lower navigation jumps between sections.
- **Inspect** opens the six-part package study. Select a part, move the separation slider, or cycle through the top, bottom and exploded views. Escape returns to the same reading position.
- The sound toggle is off by default. The motion control pauses idle movement. Reduced motion preferences disable transitions and start the scene still.
- Switch English and Chinese in the header. Use Résumé to read or print the profile.

For development, use Node 24 and run `npm ci`, then `npm run dev`. Use `npm run build` to create the Vite site in `dist/` and refresh the standalone preview. Run `npm run preview` to serve the build locally.

The geometry, instanced contacts and shaders live in `src/package.js`. The procedural textures live in `src/surfaces.js`. A Canvas 2D projection in `src/software.js` supports browsers without WebGL 2. The build takes the CV sections directly from `docs/index.html`. Update translations in `src/language.js` when changing the English copy. The previous standalone study is in `preview/JH-4A48-v0.1.html`.

## Layer sequence

| Model | Portfolio section |
| --- | --- |
| Package | Introduction |
| Passivation | About |
| M4 · M3 · M2 · M1 | Astera Labs · UTRA · University of Toronto · OMNIVISION |
| Vias | Projects |
| Transistor array | Skills |
| Silicon substrate | Education |
| Reassembled package | Contact |

`src/story.js` measures the document and maps the four experience articles to metal layers. If the number of organizations changes, update this mapping and the poses in `src/sequence.js`. The WebGL and Canvas renderers share that timeline. See `src/wafer.js` for die geometry. Run `npm test` to check the layer order, scroll mapping and reassembly.

## Published portfolio

[Personal website](https://houjingl.github.io/) built with plain HTML, CSS and JavaScript. No build step or external scripts.

## Local preview

Open `docs/index.html` in a modern browser. Drag the particles to rotate, click or tap to switch shapes, or use the pause button and timeline. The animation starts paused when reduced motion is enabled.

## Files

- `docs/index.html` contains the profile, project links and page structure.
- `docs/site.css` defines the layout, type, colors and responsive styles.
- `docs/cloud.js` creates the particle geometry and projects it into a pixel buffer.
- `docs/motion.js` handles rendering, input, playback and visibility.
- `archive/v1.html` preserves the initial static design draft.
- [Motion preview](preview/JH.gif) shows one cycle of the particle effect. The live page renders the effect in real time.

## Publishing

GitHub Pages publishes the `docs` directory on `main`. Push changes to that branch to update the site. Profile text and links are maintained manually.
