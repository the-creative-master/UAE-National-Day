# Eid Al Etihad 2026 — 55th UAE National Day · عيد الاتحاد

A celebratory single-page website for the 55th National Day of the United Arab Emirates (2 December 2026), built as a tribute from Sharjah.

## What's inside

| Section | What it does |
| --- | --- |
| **Hero** | Blue-hour dunes, a canvas of stars and fireworks (tap the sky or hit *Light the fireworks*), a golden falcon with mouse parallax, and a live "today" badge. |
| **The union in numbers** | Count-up stats including "days as one nation", computed live from 2 December 1971. |
| **The Story** | A sepia majlis image and a nine-moment timeline from the 1968 Union Accord to today. |
| **The Founding Father** | A rotating set of Sheikh Zayed's published quotes on the union, progress, the environment and heritage — each attributed, wording verified against Khaleej Times, the UAE Ministry of Foreign Affairs and Emirates Nature-WWF. |
| **The Seven Emirates** | An auto-rotating explorer with landmark photography, capital, and a fact for each emirate. |
| **Symbols of the Union** | A waving SVG/CSS flag with the meaning of each colour, plus the falcon, the Arabian oryx, the ghaf tree and the anthem *Ishy Bilady*. |
| **Did you know** | Twelve rotating facts about the union. |
| **How the Emirates celebrates** | Fireworks banner, six ways the day is marked, and a UNESCO living-heritage strip with inscription years. |
| **A Taste of Eid Al Etihad** | Luqaimat, harees, machboos, balaleet and the gahwa ritual. |
| **Many voices** | The National Day greeting in twenty of the languages spoken in the UAE. |
| **The Union Quiz** | Seven questions with explanations, shuffled answers, score and verdict. |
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
                    quotes carousel, facts carousel, quiz, greeting-card canvas renderer
assets/img/         generated imagery (hero, majlis, 7 emirates, falcon, oryx, ghaf,
                    fireworks, heritage village, food, Al Ain oasis)
assets/fonts/       self-hosted woff2: Cormorant Garamond, Manrope, Amiri (OFL)
```

## Content notes

- Historical facts were checked against UNESCO's Intangible Cultural Heritage listing for the UAE, Khaleej Times and UAE government sources.
- Sheikh Zayed's quotes are reproduced verbatim from published sources with attribution; no images or likenesses of any person were generated.
- Imagery is AI-generated for this project; fonts are open-licensed (SIL Open Font License) via Fontsource.
- An independent tribute — not affiliated with the official Union Day organisers.
