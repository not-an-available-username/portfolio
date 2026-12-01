# IVY — Portfolio

Hi, I'm **Nguyen Xuan Phuong**, also known as **IVY** 👋

This is my personal portfolio, built as a small interactive trip through a rainy Night City. Instead of a plain list of links, you meet my character, IVY. She glances at your cursor, blinks, breathes and has a few words to say on every page, while neon signs buzz and rain runs down the glass behind her.

## What's inside

| Screen | What you'll find |
| --- | --- |
| **Home** | IVY and the main menu around her |
| **01 Profile** | A bit about me: background and education |
| **02 Skills** | The tools I work with. Hover over a skill to see where I've used it |
| **03 Projects** | A swipeable gallery of things I've built, with real screenshots and recordings |
| **04 Experience** | A timeline of milestones so far |
| **05 Resume** | My CV, viewable in the page or downloadable as a PDF |
| **06 Contact** | Ways to reach me |

## Little details I had fun with

- **A character who notices you.** Her eyes follow your cursor, with each eye calibrated separately. She blinks at natural, irregular intervals, breathes, and turns her head a little toward you.
- **Hair in the breeze.** A few loose strands bend gently, each on its own timing.
- **Speech bubbles.** Hover over (or tap) IVY and she says something that fits the page.
- **A living city.** Glitch transitions between screens, droplets on the glass, distant traffic, and a handful of neon signs that hum, dim and stutter on their own.
- **Time of day.** The sky follows your local time: daylight, sunset or night. (Try `?time=18:30` in the URL.)
- **Keyboard friendly.** Press `1`–`7` to jump between screens, `Esc` to go home and `M` to toggle sound.
- **Respects your settings.** With "reduce motion" turned on, the animations stay still.

## Built with

- [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vite.dev/)
- [Motion](https://motion.dev/) for transitions
- Canvas and plain CSS for the character rig, rain and neon (no animation libraries for those)

## Run it locally

You'll need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
npm run dev
```

Then open the address Vite prints (usually http://localhost:5173).

To make a production build:

```bash
npm run build
npm run preview
```

### Optional: contact form

By default the contact form opens the visitor's email app. To send messages through a form service instead, copy `.env.example` to `.env.local` and set `VITE_CONTACT_ENDPOINT` to an endpoint that accepts a JSON POST (for example, Formspree).

## Project layout

```
src/
  sections/      one file per screen (Home, Profile, Skills, ...)
  components/    character rig, Night City background, effects, UI pieces
  hooks/         character animation loop, time-of-day atmosphere
  data/          the actual content: profile, skills, projects, dialogue
  styles/        CSS per area
public/
  ivy/           character artwork and its animation layers
  projects/      project screenshots and recordings
  resume/        CV as PDF and page images
```

Want to change what IVY says? Edit `src/data/dialogue.ts`. Projects live in `src/data/projects.ts`.

## A note on the artwork

The IVY character art is my own and is used here for this portfolio. Please don't reuse it elsewhere without asking. The code, though, is yours to read and learn from.

---

Thanks for stopping by. I hope you enjoy the walk through the city! 🌧️🌃
