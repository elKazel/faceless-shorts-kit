# 01_topic – pick a topic, check the facts

One job: turn the user's material or your own proposals into one topic with checked, dated facts.

## Inputs
- Working (this run): the user's request and material from the chat, if any
- Working (this run): `runs/_index.md` (earlier shorts, to avoid repeats)
- Reference (every run): `channel/channel.md`
- Reference (every run): `rules/facts-and-media.md`

Do NOT load: `rules/storytelling.md`, `rules/reach.md`, other stages.

## Process
1. If the user gave material, take all of it, never shorten it; check it point by point: correct / imprecise / wrong + reason.
2. If not, propose 3–6 topics that fit the channel's "In" list. Each topic is a **mystery with a cause**: something strange (the effect) and the reason behind it. Mark your recommendation. Check against `runs/_index.md` for repeats.
3. Facts only from current, dated sources; check that the hook is still true today; write down contradictions.
4. Sort the material into effect / strange part and cause / facts. Also note: one real person the story can follow (optional), a place and year for an on-screen label, and material for an either-or comment question.
5. Create the record: copy `_templates/run.md` to `runs/<NN>_<slug>/CONTEXT.md` (NN = next free number, slug = 1–3 words, lowercase, hyphens), `status: topic`.

## Outputs
- topic with checked facts (source + date, open contradictions) -> `## Notes` in `runs/<NN>_<slug>/CONTEXT.md`
- record `runs/<NN>_<slug>/CONTEXT.md` with `status: topic`

## Check
The user confirms the topic in chat. Before asking, check: every topic has a core mystery (effect ↔ cause), every source is dated, the hook is not outdated, usable visuals are likely to exist under a free licence.
