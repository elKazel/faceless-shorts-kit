# 03_voiceover – generate and check the voice

One job: turn the approved script into a voiceover and get word timings.

## Inputs
- Working (this run): `runs/<NN>_<slug>/script.md` (approved voiceover text)
- Reference (every run): `channel/channel.md` (speed, words per second)
- Reference (every run): `video/env.example` (the user copies it to .env in the same folder with FISH_API_KEY and FISH_VOICE_ID; never print or commit .env)

Do NOT load: `rules/*`, other stages.

## Process
1. If approval ① is not in the record, stop and say it is missing.
2. Write the approved voiceover text, exactly as approved, to `video/public/shorts/<NN>_<slug>/voiceover.txt`.
3. From `video/`: `node scripts/tts.mjs <NN>_<slug> public/shorts/<NN>_<slug>/voiceover.txt <speed>`. It prints duration, speech segments and words per second.
4. From `video/`: `node scripts/transcribe.mjs <NN>_<slug>` (use model `medium` instead of `medium.en` for non-English channels). It writes `captions.json` and prints every word with its time.
5. Compare the transcript with the script word by word. Whisper sometimes doubles a word or drops the last one: fix `captions.json` by hand. Put phonetic spellings back to the real spelling.
6. If the voice garbled or skipped something, regenerate the **whole** voiceover. Never splice audio.
7. First voiceover of the channel: write the measured words per second into `channel/channel.md`.
8. Report in chat: duration, complete yes/no, words per second. Do not send the MP3. Continue to [04_visuals](../04_visuals/CONTEXT.md) without asking.

## Outputs
- `voiceover.mp3`, `voiceover.txt`, `captions.json` -> `video/public/shorts/<NN>_<slug>/`
- record with `status: voiceover`

## Check
Transcript matches the approved script, duration and words per second are reported, nothing is spliced.
