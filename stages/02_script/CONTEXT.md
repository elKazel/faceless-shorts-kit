# 02_script – story-first script with hooks

One job: write the script with beat map, fact check and hook variants, and present it for approval ①.

## Inputs
- Working (this run): `runs/<NN>_<slug>/CONTEXT.md` (topic and checked facts under `## Notes`)
- Reference (every run): `channel/channel.md`
- Reference (every run): `rules/storytelling.md`
- Reference (every run): `rules/reach.md`
- Reference (every run): `_templates/script.md`

Do NOT load: `rules/facts-and-media.md` beyond what the record already holds, other stages.

## Process
1. If the topic is missing or the facts are unchecked, stop and say what is missing.
2. Write `runs/<NN>_<slug>/script.md` from `_templates/script.md`.
3. **Arc:** open on the effect (the strange part), never on the cause. Escalate. Keep the cause hidden until about 70–75 % of the runtime, then reveal it through a picture or a number. End on the strongest line, then the loop bridge.
4. **Length:** target seconds × words per second from `channel/channel.md` (until measured, assume 2.8 words/s). A 50 s short at 2.8 words/s is about 140 words.
5. **Write for the voice:** short sentences, no dashes, no brackets, numbers as the voice should say them, hard-to-say names written phonetically in the voiceover (captions keep the real spelling, fix them after transcription).
6. Sentence 1 is the strongest anomaly and doubles as the video title. No question as sentence 1, no place name as sentence 1.
7. Fill in the storytelling check and the reach checklist under the script with real quotes. Fix every ❌ before showing it (except the user's own material: ask).
8. Present in chat: full voiceover, word count, estimated duration, 3–5 hook variants (each with its 3–5 word overlay) with one recommended, beat map, loop test (ending + hook read together), both check tables. Stop.
9. Record: `status: script`.

## Outputs
- `runs/<NN>_<slug>/script.md`
- record with `status: script`; after the user's "ok" `status: approved-1`

## Check
**Approval ①:** the user reads script and hook variants and answers "ok". Only then set `status: approved-1` and write date and the user's words under `## Approvals`. Any text change after that is a new approval.
