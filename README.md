# bruh — your setup notebook

A free, private, personalizable companion app for teens, built as a replica of a
setup notebook a mom built for her daughter: everything in one place, decisions
still in the teen's hands.

**Live app:** <https://reneejanelle121-debug.github.io/bruh-app/> once GitHub
Pages is enabled for this repo (Settings → Pages → Deploy from a branch →
`main` / root). It installs to a phone home screen from the browser — no app
store, no fees, no account.

## What is inside

- **Mood & Symptoms** — mood 1–5, tags, symptoms or none, intensity, what lifted
  you, 14-entry pattern chart
- **Sleep** — bedtime, wake time, hours, what kept you up
- **Medication Taken** — "I took it" buttons, undo, duplicate warning,
  unsure-dose safety card. Names are entered only after the user verifies them
  against their portal or labels. No dose advice, ever.
- **Social Media Time** — chunks, daily total, 7-day chart, optional target
- **Homework** — class, assignment, due, progress, next tiny step
- **Goals** — 2 short-term + 2 long-term, steps, timeline, halfway marker
- **Restock List** — starter items, Stocked / Low / Out
- **Appointments** — booked vs. needs-booking pile
- **Session Log** — therapy/IOP/counseling notes, private and separate
- **Relationship Tracker** — editable person labels (role labels like "MyBuddy"
  mean the data survives a breakup), emotion, make-it-again or fix-it,
  keep-my-power reflection
- **Safety Log** — screenshot-first incident log, block reminder on every save,
  review-first export the teen sends themselves
- **Affirmations** — original cards in clean / lightly sarcastic / bold modes,
  favorites, custom cards
- **Psych Learning** — daily 3-minute cards with keep-my-power reflections
- **Decisions queue** — 12 setup decisions that stay the teen's, editable
- **Proposed features** — off by default; nothing runs without an explicit yes

## Personalize it

Open **Set Up / Personalize**: your name, what you call the app, tone, cozy
coloring (warm/no-blue by default), quiet hours, affirmation mode, social media
target, relationship person labels, and which spaces are on or off.

## Privacy

No account, no server, no analytics, no location, no background monitoring, no
passwords. Everything entered is stored only in the user's own browser
(`localStorage`) on their own device. Export and erase are built in. Nothing is
ever sent automatically — including the safety log, which the teen reviews and
shares themselves.

## Guardrails

Medical/safety data stays separate. No diagnosis, no dose advice. Medication
names verified only. Immediate danger: call 911. Proposed features need an
explicit yes; "no" is a complete answer.

## Run it locally

Any static server works, for example:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## License

MIT — fork it, personalize it, share it free.
