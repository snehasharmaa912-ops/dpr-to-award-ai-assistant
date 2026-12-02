# DPR to Award AI Assistant (UKIS Hackathon 2026 prototype)

Drafts an RFP for Uttarakhand departments with rule-linked clauses, generates evaluation criteria as structured scoring fields, and scores pasted vendor bids with evidence for every score.

## Run
Open `index.html` in any browser. No install, no server, no network calls. All data stays on the device.

## Files
- `rules.js`: clause base and editable parameters (EMD %, penalties, terrain loading)
- `engine.js`: drafting, criteria generation, bid parsing and scoring
- `sample.js`: synthetic demo bids
- `app.js`, `index.html`: interface
- `test.js`: `node test.js` runs a smoke test

## Honest limits
- Current version is rule-based text matching. It does not use an AI model.
- Parameter values and regulation citations are starting defaults. Officers must verify them against current GFR and Uttarakhand Procurement Rules.
- Bid parsing reads plain text only (no PDFs or tables yet) and can miss unusual wording.
- Not piloted with any department. Sample bids are synthetic.

## Publish a live demo
Repo Settings, Pages, Deploy from branch `main`, folder `/ (root)`. The link appears after about a minute.
