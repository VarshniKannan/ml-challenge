# Knitality

Describe someone through a quick quiz and get a sweater designed around their personality:
colours from colour psychology, shape and knit from their style personality, and personal
touches like their pet's face, a name or a jersey number. Every choice comes with a reason.

## Run it

```bash
npm install
npm run dev
```

Then open the address it prints (usually http://localhost:5173).
Open `http://localhost:5173/#gallery` to see every garment, neckline, pattern and knit drawn side by side.

## How it works

1. **Quiz** (`src/data/quiz.js`): 10 questions written as relatable lines. Each answer adds points to
   7 style personalities (Natural, Classic, Polished, Romantic, Dramatic, Creative, Streetwear) and to
   11 colour moods, or sets the occasion, climate, cut and size.
2. **Profile** (`src/engine/profile.js`): turns the points into a style blend (for example 70% Natural +
   20% Romantic) and a 5-colour palette: 3 mood colours in the shade that suits their style, plus 2 neutrals,
   with a warm/cool balance rule.
3. **Design** (`src/engine/design.js`): scores every option (garment, neckline, sleeves, fit, length,
   knit, pattern, buttons) against the blend, occasion, climate and cut, picks the best layer by layer,
   and skips combinations that don't work together. It makes 3 options, plus an endless feed of variations.
4. **Drawing** (`src/components/Sweater.jsx`): draws the sweater as layered SVG shapes, so every colour,
   pattern and detail can be changed instantly in Customise.

All design options and their personality scores live in `src/data/options.js`, so adding a new pattern
or neckline means adding one entry there and drawing it in `Sweater.jsx`.

## Copyright-safe by design

Personal text is typed by the user and knitted in our own fonts. The app never draws logos, team crests
or characters.
