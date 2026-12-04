# Eid Al Etihad 2026 — 55th UAE National Day · عيد الاتحاد

An independent, celebratory single-page website for the 55th National Day of the United Arab Emirates (2 December 2026), built as a tribute from Sharjah. **Not an official government website.**

> **Status: closed.** The celebration ended on 2 December 2026. The site now shows a "concluded" ribbon, a farewell hero with a live countdown to the 56th (2 December 2027), fireworks only on request, and all content remains browsable as an archive.

## What's inside

| Section | What it does |
| --- | --- |
| **Hero** | Blue-hour dunes, a canvas of stars and fireworks (tap the sky or hit *Light the fireworks*), and a live "today" badge. |
| **The union in numbers** | Count-up stats including "days as one nation", computed live from 2 December 1971. |
| **The Story** | A sepia majlis image and a nine-moment timeline from the 1968 Union Accord to today. |
| **The Founding Father** | A rotating set of Sheikh Zayed's published quotes on the union, progress, the environment and heritage — each attributed, wording verified against Khaleej Times, the UAE Ministry of Foreign Affairs and Emirates Nature-WWF. |
| **The Seven Emirates** | An auto-rotating explorer with landmark photography, capital, and a fact for each emirate. |
| **Symbols of the Union** | The flag at its exact 1:2 ratio in the official colours, with the meaning of each colour, plus the falcon, the Arabian oryx, the ghaf tree and the anthem *Ishy Bilady*. |
| **Did you know** | Twelve rotating facts about the union. |
| **How the Emirates celebrates** | Fireworks banner, six ways the day is marked, and a UNESCO living-heritage strip with inscription years. |
| **A Taste of Eid Al Etihad** | Luqaimat, harees, machboos, balaleet and the gahwa ritual. |
| **Many voices** | The National Day greeting in twenty of the languages spoken in the UAE. |
| **The Union Quiz** | Seven questions with explanations, shuffled answers, score and verdict. |
| **Send a Greeting** | A greeting-card maker drawn natively on `<canvas>` — three designs, three bilingual messages, "to/from" names — downloadable as a PNG or shared via the Web Share API. |

Content is bilingual (English + Arabic), fully responsive, keyboard-accessible, and honours `prefers-reduced-motion`.

## Flag & emblem guidelines followed

- The flag is rendered only as a complete, undistorted rectangle at the official **1:2 ratio**, in the official colours — red `#EF3340` (Pantone 186 C), green `#009739` (Pantone 348 C), white `#FFFFFF`, black `#000000` — both in the SVG and in the greeting-card canvas.
- No filters, shadows, overlays, rounded corners, cropping or masking are applied to the flag; no text or UI sits on top of it; it has clear space around it.
- The flag is never stretched into banners or reduced to decorative stripes/dots.
- The UAE national emblem (golden falcon) is **not** used; the falcon appears only as text in the symbols section.
- No AI-generated image depicts a leader, a person, or a flag.
- The site states clearly that it is an independent tribute, not an official portal.

## Run it

No build step, no dependencies. Use the bundled preview server (it sends `Cache-Control: no-store` so edits always show up immediately):

```bash
python3 serve.py 4173
# then open http://localhost:4173
```

Any static file server works too, but plain `python3 -m http.server` sends no cache headers, so browsers may keep a stale stylesheet — hard-refresh if you use it.

## Structure

```
index.html          markup + inline SVG flag
css/style.css       design tokens, layout, animations
js/main.js          nav, reveal-on-scroll, fireworks canvas, emirates explorer,
                    quotes carousel, facts carousel, quiz, greeting-card canvas renderer
serve.py            no-cache static preview server
assets/img/         generated imagery as WebP (hero, majlis, 7 emirates, oryx, ghaf,
                    anthem, fireworks, heritage village, food, Al Ain oasis) + og-hero.jpg
                    for social previews only
assets/fonts/       self-hosted woff2: Cormorant Garamond, Manrope, Amiri (OFL)
```

## Content notes

- Historical facts were checked against UNESCO's Intangible Cultural Heritage listing for the UAE, Khaleej Times and UAE government sources.
- Sheikh Zayed's quotes are reproduced verbatim from published sources with attribution.
- Imagery is AI-generated for this project; fonts are open-licensed (SIL Open Font License) via Fontsource.
