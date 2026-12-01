# Rise Dashboard

`rise.html` is the app (GitHub Pages, push to main deploys). Syntax-check every inline
script before pushing.

## The User Guide must stay current

`guide.html` is the in-app User Guide (the "Guide" tab and the "?" button in Rise).
Khadijah and the MCEs use it as the manual, so **every change users can notice ships
with its guide update in the same push**:

1. Update the section for that tab (`<section id="g-<tab>">`): what it does, how to use
   it, the rules and thresholds. Quote numbers exactly as the code has them.
2. Add a dated line at the top of **What's new** (`<ol id="whatsnew">`), newest first,
   plain words, who asked for it.
3. Retake the screenshot if the screen looks different (see below).
4. A new tab needs a new section with `id="g-<tab>"` and a line in the contents.

`tools/check-guide.js` (run by `.github/workflows/guide-check.yml`) fails the push when
a tab has no section, a screenshot is missing, or rise.html changed without guide.html.
Use `[guide-skip]` in the commit message only for changes no user will notice.

## Screenshots: this repo is PUBLIC

Never commit a screenshot showing a real caregiver, client or staff name, phone number,
email or note text. Before each capture, paste `tools/guide-mask.js` into the console on
the live page (it swaps in made-up names, replaces phones and emails, blurs notes), then
look at the image before committing. Crop away the Viv contact line on the caregiver
header. Save as JPEG, about 1400px wide or less, in `guide/img/`.

Writing style for the guide: plain words for MCEs, short sentences, no em dashes, no
blockquotes, say "visit" not "shift", "Scheduling Partner" not "scheduler".
