# Trading homepage — static site

Single-page homepage, ready for GitHub Pages. No build step and no backend.

## Deploy
1. Push the contents of this folder (keep `index.html` at the repository root) to a GitHub repository.
2. Settings → Pages → Source: "Deploy from a branch" → branch `main`, folder `/ (root)`.
3. Open `https://<user>.github.io/<repo>/`.

All local paths are relative, so the site also works from a project sub-path.

## Structure
```
index.html            page markup + inlined, minified CSS
assets/js/main.js     interactions (deferred, ~5 KB)
assets/img/*.webp     optimised images
assets/img/favicon.svg
.nojekyll             tells GitHub Pages to serve files as-is
```

## Placeholders to replace before launch
- FAQ answers: [YOUR PLATFORMS], [YOUR MINIMUM DEPOSIT], [YOUR MOBILE APP]
- "Logo" brand name and all `href="#"` link targets
