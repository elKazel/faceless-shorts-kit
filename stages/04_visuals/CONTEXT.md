# 04_visuals – clickable gallery

One job: collect candidate clips and pictures per scene, show them as a clickable gallery and read back the user's picks.

## Inputs
- Working (this run): `runs/<NN>_<slug>/script.md` (beat map)
- Working (this run): `video/public/shorts/<NN>_<slug>/captions.json` (word timings, for the scene cuts)
- Reference (every run): `rules/facts-and-media.md`
- Reference (every run): `rules/storytelling.md` (only rule 4, re-hooks)

Do NOT load: `rules/reach.md`, other stages.

## Process
1. If voiceover or captions are missing, stop and say what is missing.
2. Cut the voiceover into scenes of 2–5 s (rule 4: a new impulse at least every 3–5 s). Scene 1 is the hook picture: the strongest mystery image of the short, in motion if possible.
3. Per scene search clips first, photos only where no clip fits, from free sources (see `rules/facts-and-media.md`). 3–6 candidates per scene, 3 for the hook. Search by motif, not only by place name. The picture should sharpen the sentence or hint at the next one, not just illustrate it.
4. Write `video/public/shorts/<NN>_<slug>/candidates.json` (format in the header of `video/scripts/gallery.mjs`), then from `video/`: `node scripts/gallery.mjs <NN>_<slug>`.
5. Open `video/out/<NN>_<slug>/gallery.html` in a browser the user can see. Check that every preview loads and every label matches the picture.
6. The user clicks one candidate per scene and adds notes. When they say "done", read the picks with `window.kitPicks()` (if you drive the browser) or ask them to press "Copy picks" and paste. Do not reload the tab before that.
7. Download nothing before approval ②.

## Outputs
- `candidates.json` -> `video/public/shorts/<NN>_<slug>/`
- `gallery.html` -> `video/out/<NN>_<slug>/`
- the picks (scene, candidate, note) -> `## Notes` in the record; after the user's "ok" `status: approved-2`

## Check
**Approval ②:** every scene has a pick, the user said "ok"/"done". Write date and words under `## Approvals`.
