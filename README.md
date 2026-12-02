# Eid Al Etihad 2026 — 55th UAE National Day · عيد الاتحاد

A celebratory single-page website for the 55th National Day of the United Arab Emirates (2 December 2026), built as a tribute from Sharjah.

## What's inside

| Section | What it does |
| --- | --- |
| **Hero** | Night-descent dunes, a canvas of stars and fireworks (tap the sky or hit *Light the fireworks*), a golden falcon with mouse parallax, and a live "days as one nation" figure. |
| **The Story** | A nine-moment timeline from the 1968 Union Accord to today, with a quote from the founding father, Sheikh Zayed. |
| **The Seven Emirates** | An auto-rotating explorer with landmark photography, capital, and a fact for each emirate. |
| **Symbols of the Union** | A waving SVG/CSS flag with the meaning of each colour, plus the falcon, the Arabian oryx, the ghaf tree and the anthem *Ishy Bilady*. |
| **Did you know** | A rotating set of facts about the union. |
| **Send a Greeting** | A greeting-card maker drawn natively on `<canvas>` — three designs, three bilingual messages, "to/from" names — downloadable as a PNG or shared via the Web Share API. |

Content is bilingual (English + Arabic), fully responsive, keyboard-accessible, and honours `prefers-reduced-motion`.

## Run it

No build step, no dependencies. Any static file server works:

```bash
python3 -m http.server 4173 --bind 0.0.0.0
# then open http://localhost:4173
```

## Structure

```
index.html          markup + inline SVG flag
css/style.css       design tokens, layout, animations
js/main.js          nav, reveal-on-scroll, fireworks canvas, emirates explorer,
                    facts carousel, greeting-card canvas renderer
assets/img/         generated imagery (hero, 7 emirates, falcon, oryx)
assets/fonts/       self-hosted woff2: Cormorant Garamond, Manrope, Amiri (OFL)
```

## Credits

- Imagery is AI-generated for this project.
- Fonts are open-licensed (SIL Open Font License) via Fontsource.
- An independent tribute — not affiliated with the official Union Day organisers.
