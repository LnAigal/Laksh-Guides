# Laksh Guides

A static, framework-free reference site: one landing page plus nine topic guides.

## Structure

```
index.html                  Landing page (cards + search)
*Guide.html                 Individual guides
assets/guide.css            Shared guide styles
assets/guide.js             Shared guide behaviour
assets/home.css             Landing-page styles
assets/home.js              Landing-page behaviour
assets/nnhicon.jpg          Offline copy of the Notes Hub icon
```

Theme initialization stays inline in each `<head>` so the saved/system theme is applied before first paint (no flash). The only per-page CSS left inline in a guide is brand-specific overrides (icon mask, accent colour, hero glow) and guide-specific components.

## Adding a guide

1. Copy an existing guide and keep its `<link href="assets/guide.css">` and `<script src="assets/guide.js" defer>` tags.
2. Update the title, meta description, breadcrumb, sidebar logo and TOC links.
3. Put brand-only CSS in the small inline `<style>` block.
4. Wire the guide into `index.html` (nav, mobile drawer, card with `data-id`/`data-keywords`, and the guide count) and add its SVG mask to `assets/home.css`.

## Shared behaviour

- Dark/light theme with `localStorage` persistence and system preference fallback
- Sidebar TOC with active-section highlighting and `/` topic filter
- Reading progress bar, copy buttons on code blocks, back-to-top
- Responsive drawer (44px tap targets, safe-area insets), focus trapping, skip links
- Print stylesheets on every page
- Confetti on copy for Git and Linux guides (`<body data-confetti="true">`)
- All motion respects `prefers-reduced-motion`
