# 07_upload-package – write and deliver the upload package

One job: deliver the upload package as a file and in full in the chat.

## Inputs
- Working (this run): `runs/<NN>_<slug>/script.md` (sentence 1, fact check, sources)
- Working (this run): `video/public/shorts/<NN>_<slug>/SOURCES.txt` (credits)
- Reference (every run): `rules/reach.md` (section 5)
- Reference (every run): `_templates/upload.md`
- Reference (every run): `channel/channel.md` (platforms)

Do NOT load: `rules/storytelling.md`, other stages.

## Process
1. If the upload copy is missing, stop and say step 06 is not done.
2. Fill in `_templates/upload.md` as `runs/<NN>_<slug>/upload.md`: every field, every platform from `channel/channel.md`. Title = sentence 1 (45–55 characters). Credits from `SOURCES.txt`.
3. Show the whole package in chat, every field in its own code block so it can be copied. Never only point to the file.
4. Uploading is the user's job; don't upload.
5. Record: `status: done`. Then from the kit folder: `python -I tools/index.py runs`.

## Outputs
- `runs/<NN>_<slug>/upload.md`
- package in chat
- `runs/_index.md` updated

## Check
Every field of the template is filled in, for every platform; pinned comment is an either-or question; at most 3 hashtags.
