# Dialsheet — a tiny CRM / lead board

A simple, no-signup lead-tracking board: put a lead in, work it through calls
and follow-ups, and see where every lead currently stands. No backend, no
database — everything lives in your browser's local storage.

## What it does

- Add a lead (name, phone, email, source, notes)
- Move a lead through 5 stages: **New → Cold Calling → Follow-up → Converted → Lost**
- Click a card to edit details or delete it
- Search leads by name or phone
- Stats bar: total leads, leads currently being worked, conversions, win rate
- Data is saved automatically in your browser (`localStorage`) — nothing is sent to a server

## Run it

No build step needed. Either:

1. **Open directly** — double-click `index.html`, or
2. **GitHub Pages** — enable Pages on this repo (Settings → Pages → deploy from `main` branch, root folder) and it's live at `https://<your-username>.github.io/<repo-name>/`

## Files

```
index.html   structure of the page
style.css    all styling / theme
script.js    lead data, board rendering, form logic
```

## Notes

- Data is stored per-browser. Clearing browser storage (or opening on another
  device) starts fresh.
- No external dependencies — pure HTML/CSS/JS.
