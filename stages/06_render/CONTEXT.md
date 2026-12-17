# 06_render – final render and upload copy

One job: render the approved short and put the upload copy where the user picks it up.

## Inputs
- Working (this run): `video/public/shorts/<NN>_<slug>/short.json` (approved)
- Reference (every run): `channel/channel.md` (folder for finished uploads)

Do NOT load: `rules/*`, other stages.

## Process
1. If approval ③ is missing, stop and say so.
2. From `video/`: `node scripts/render.mjs <NN>_<slug> "<upload folder from channel.md>"`. It renders the master and an upload copy normalised to −14 LUFS with fast start.
3. Check the printed probe: 1080×1920, duration as expected, an audio stream exists.
4. Show the user the upload copy.
5. Record: `status: rendered`, paths under `## Files`.

## Outputs
- `short.mp4` -> `video/out/<NN>_<slug>/`
- `<NN>_<slug>_upload.mp4` -> upload folder
- record with `status: rendered`

## Check
Upload copy exists, has audio, 1080×1920, right duration.
