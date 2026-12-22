# IMPROVE Academy

The online basketball academy for coaches and players. *Train yourself, by yourself, with a plan.*

A static web app (HTML, CSS, vanilla JavaScript): no build step, no server, no paid service. It runs on GitHub Pages for free.

## Two pathways

**Coach pathway**: progressive levels built from years of coaching experience. Training is practical: simulated game situations, then training loops until each situation is mastered. Each lesson combines a video, key points, an on-court task, the 2D tactical simulator and a freeze-and-decide check. Lessons unlock one by one.

**Player pathway**: profile, then tests skill by skill (on-court tests with demo videos, plus in-app tests: Basketball IQ, Go / No-Go, mindset check), then a personal profile and plan. The training loop works drill by drill: 4 tiers (stationary, on the move, chained, under pressure), up one tier after 2 sessions in a row at 80 %, and a retest after the last tier or every 4 weeks.

## Files

| File | What it holds |
|---|---|
| `index.html` | App shell |
| `css/app.css` | IMPROVE brand (dark, orange, Barlow Condensed + Inter) |
| `js/coach.js` | Coach curriculum: levels, lessons, quizzes, video slots |
| `js/plays.js` | Simulator library: actions, systems, defenses, freeze questions |
| `js/player.js` | Skills, tests and thresholds, drills and tiers, video slots |
| `js/sim.js` | 2D tactical simulator engine (SVG) |
| `js/app.js` | Router, views, progression logic |

## Add a video

Every lesson, test and drill has a `video: null` field. Replace `null` with:
- a YouTube video id, for example `video: "dQw4w9WgXcQ"`, or
- a link to an MP4 file, for example `video: "videos/dt1.mp4"`.

## Add a play to the simulator

Add an entry in `js/plays.js`: starting positions in metres (x from -7.5 to 7.5, y from the baseline), then steps with `moves` (cut, dribble, screen), `pass`, `dmoves` for defenders, and a `decide` step to freeze the play and ask a question.

## Publish on GitHub Pages (free)

1. Push this folder to a **public** repository.
2. Settings → Pages → Source: *Deploy from a branch* → branch `main`, folder `/ (root)`.
3. The app is live at `https://<your-account>.github.io/<repo>/`.

## Data

Progress is stored in the browser of each user (localStorage). The About page lets users download a backup and restore it on another device. Test thresholds are IMPROVE proposals, to be validated with real player data.
