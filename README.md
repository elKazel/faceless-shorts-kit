# Faceless Shorts Kit

An agent workflow plus a Remotion template for making faceless vertical shorts (YouTube Shorts, Instagram Reels, TikTok) with a coding agent such as Claude Code. You bring the channel idea; the agent researches, writes, voices, builds and renders. You approve three times.

<a href="https://elkazel.github.io/faceless-shorts-kit/demo.mp4"><img src="docs/demo.gif" width="240" alt="Demo short made with this kit"></a>

**[▶ Watch the demo with sound (60 s)](https://elkazel.github.io/faceless-shorts-kit/demo.mp4)**: a short about this kit, made with this kit. Script written by Claude under the rules in `rules/`, voice by Fish Audio ("Adrian"), edited by the `Short` composition from one `short.json`, three human approvals.

```
topic → script ① → voiceover → visuals ② → build + storyboard ③ → render → upload package
```

| Approval | You see | Only then |
|---|---|---|
| ① | script, 3–5 hook variants, fact check, storytelling check | voiceover |
| ② | clickable gallery of clips/photos per scene | download and build |
| ③ | storyboard + draft video | final render |

## What's inside

| Path | What it is |
|---|---|
| `AGENTS.md` | entry point for the agent: which step to run, where to stop |
| `channel/channel.md` | **your channel profile**, the only file you must fill in |
| `rules/` | storytelling (open loop, but/therefore, one idea, re-hooks, stakes, loop ending), reach (friction, sharing, follows, upload package), facts and media licensing |
| `stages/` | one contract per step: inputs, process, outputs, check. Each step loads only what it needs. |
| `_templates/` | record, script and upload-package templates |
| `video/` | Remotion project: one `Short` composition driven by a `short.json` per short, plus scripts for TTS, word timings, gallery, stills and render |
| `tools/` | `index.py` lists your shorts with their status, `links.py` checks that every link in the docs resolves |

## Requirements

- Node.js 20.12 or newer, [ffmpeg](https://ffmpeg.org/) and ffprobe on the PATH
- Python 3 (only for `tools/`)
- A [Fish Audio](https://fish.audio) API key and a voice id (for the voiceover)
- A coding agent that reads `AGENTS.md`, e.g. [Claude Code](https://claude.com/claude-code)

## Quick start

```bash
git clone https://github.com/<you>/faceless-shorts-kit
cd faceless-shorts-kit/video
npm install
node scripts/render.mjs example      # renders the bundled demo to out/example/
```

The demo uses generated test pictures and hand-timed captions, no voice, so it renders without any key.

Then:

1. Fill in `channel/channel.md`.
2. Copy `video/env.example` to `video/.env` and add `FISH_API_KEY` and `FISH_VOICE_ID`. `.env` is git-ignored.
3. Open the kit folder in your agent and say: *"Make a new short."* It starts at `AGENTS.md`.

## How a short is described

Everything about one short lives in `video/public/shorts/<id>/`: media files, `voiceover.mp3`, `captions.json` and `short.json`:

```json
{
  "hook": "No camera. Still moving.",
  "badge": "My Series",
  "voiceover": "voiceover.mp3",
  "followHint": {"at": 32, "text": "More on the channel"},
  "theme": {"bg": "#0E0E10", "text": "#F4F1EA", "accent": "#FBD206"},
  "scenes": [
    {"start": 0, "media": "01_hook.mp4", "motion": "in"},
    {"start": 3.4, "media": "02_map.jpg", "motion": "left", "sub": "Somewhere · 1962"},
    {"start": 7.9, "card": "60", "sub": "years"}
  ]
}
```

`start` is in seconds on the voiceover clock (the same clock as `captions.json`). The length of the video follows the last spoken word. All fields are documented at the top of [`video/src/Short.tsx`](video/src/Short.tsx).

## Scripts (run from `video/`)

| Command | Does |
|---|---|
| `node scripts/tts.mjs <id> <textFile> [speed]` | voiceover via Fish Audio, prints duration, speech segments, words/s |
| `node scripts/transcribe.mjs <id> [model]` | word timings with local whisper.cpp (downloads on first run, ~1.5 GB for `medium.en`) |
| `node scripts/gallery.mjs <id>` | clickable gallery from `candidates.json` for approval ② |
| `node scripts/stills.mjs <id> <t1> <t2> …` | stills + contact sheet for the storyboard |
| `node scripts/render.mjs <id> [uploadDir]` | master render + upload copy at −14 LUFS |
| `npx remotion studio` | live preview in the browser |

## Make it yours

- **Look:** colours and font in `short.json` → `theme`; layout and animation in `video/src/Short.tsx`. To use a Google font, add `@remotion/google-fonts` and load it there.
- **Rules:** edit `rules/*.md`. Channel-specific exceptions go in `channel/channel.md` under "Extra rules".
- **Another TTS:** `video/scripts/tts.mjs` is ~60 lines; swap the `fetch` call for your provider and keep writing `voiceover.mp3`.
- **Your shorts stay private:** `runs/*` and `video/public/shorts/*` (except `example`) are git-ignored.

## License

MIT. Media you add is under its own licence: note it in each short's `SOURCES.txt`.
