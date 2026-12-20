# Jerry Hou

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
