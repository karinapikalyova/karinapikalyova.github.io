# Personal website

Plain HTML/CSS/JS. No build step; GitHub Pages serves it as is.

- `index.html`: all content (Hero + Sections 1–6)
- `assets/css/style.css`: styles and colors (`--accent` is the icon hover color)
- `assets/js/main.js`: icons, dark mode toggle, mobile menu
- `assets/img/`: put your photo here as `photo.jpg` and swap the `KP` placeholder in `index.html`

Icons come from [Lucide](https://lucide.dev/icons). To change one, edit `data-lucide="..."` in `index.html`.

## Preview locally

    python3 -m http.server 8765

Then open http://localhost:8765.

## Publish on GitHub Pages

1. Create a repo named `<your-username>.github.io` on GitHub.
2. Push this folder to its `main` branch.
3. In the repo, open Settings → Pages and set Source to "Deploy from a branch", `main`, `/ (root)`.
4. The site goes live at `https://<your-username>.github.io` within a minute or two.
