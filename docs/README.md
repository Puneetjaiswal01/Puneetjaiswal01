# Puneet Jaiswal — portfolio website

A responsive GitHub Pages portfolio served from `docs/`, built with HTML, CSS and browser-native ES modules. No build step or runtime dependencies.

## Experience

- Dark graphite and mint visual system, responsive navigation, reduced-motion support, and keyboard focus states.
- Interactive 3D architecture stack with pointer-controlled perspective, a pause control, and off-screen rendering suspension. No third-party 3D runtime.
- PlugNear pilot case study with an illustrative product visual (not live charger data).
- Ten source-linked project cards, filterable by Mobile and Systems & APIs, with progressive expansion.
- Three working demos: Expense Notebook, Offline Sync Lab, and Startup Benchmark.
- Experience timeline and direct GitHub, LinkedIn, and email links.

`scene.mjs` renders the 3D hero. `interface.mjs` owns navigation and gallery interactions. `app.mjs` and `model.mjs` own the demos. Expense entries stay in the visitor’s browser. The sync server and benchmark samples are synthetic. Career content follows the supplied resume; the demos are independent portfolio work.

## Local development

From the repository root:

```sh
python3 -m http.server 3000 --directory docs
node docs/model.test.mjs
```

Open http://localhost:3000. Google Fonts are optional; system fonts are fallbacks. All site assets and imports use relative URLs for the `/Puneetjaiswal01/` GitHub Pages path.
