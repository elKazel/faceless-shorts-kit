# 05_build – build the short, show the storyboard

One job: download the picks, write `short.json`, check density and present storyboard + draft for approval ③.

## Inputs
- Working (this run): `runs/<NN>_<slug>/CONTEXT.md` (picks under `## Notes`)
- Working (this run): `runs/<NN>_<slug>/script.md` (beat map, hook overlay)
- Working (this run): `video/public/shorts/<NN>_<slug>/captions.json`
- Reference (every run): `channel/channel.md` (look, series badge)
- Reference (every run): `rules/facts-and-media.md` (download and licence part)
- Reference (every run): `video/src/Short.tsx` (the `ShortSpec` and `Scene` types at the top define the short file)
- Reference (every run): `video/public/shorts/example/short.json` (a working example)

Do NOT load: `rules/reach.md` beyond the series badge and follow hint, other stages.

## Process
1. If approval ② is missing, stop and say so.
2. Download the picked files into `video/public/shorts/<NN>_<slug>/` with short names (`01_hook.mp4`, `02_map.jpg`, …). Look at every file after download. Write author, URL and licence of each file into `SOURCES.txt` in the same folder. A file that breaks is never replaced silently.
3. Write `short.json`: `hook` (overlay from the approved hook), `badge` (series, optional), `voiceover: "voiceover.mp3"`, `theme` from `channel/channel.md`, `followHint` between s 30 and 40 in a calm moment, and one scene per picked file with `start` = the start time of the scene's first word in `captions.json`. Use `card` scenes for years and numbers that must land. The last scene shows the same picture as the first (loop).
4. From `video/`: `npx tsc`, then `node scripts/stills.mjs <NN>_<slug> <t1> <t2> …` with one time per scene. Look at the stills at full size: text readable, nothing important under the captions, faces not cut off.
5. **Density check:** a table with one row per scene: time, voiceover line, what the viewer sees, re-hook / sharpening. Any gap over 5 s without a new impulse gets fixed before showing.
6. Render a draft: `node scripts/render.mjs <NN>_<slug>`.
7. Present: storyboard (`video/out/<NN>_<slug>/storyboard.jpg`), density table, draft video. On changes, show only the changed scenes. Stop.

## Outputs
- media files, `SOURCES.txt`, `short.json` -> `video/public/shorts/<NN>_<slug>/`
- `storyboard.jpg`, `short.mp4` (draft) -> `video/out/<NN>_<slug>/`
- record with `status: build`; after the user's "ok" `status: approved-3`

## Check
Density table passes. **Approval ③:** the user sees storyboard and draft and says "ok". No final render without it.
