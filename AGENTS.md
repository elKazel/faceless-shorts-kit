# Faceless Shorts Kit – agent entry point

This folder is the agent's instructions. It turns a topic into a finished vertical short (9:16 MP4) plus an upload package, in seven steps with three human approvals. Works with any coding agent that reads `AGENTS.md` (Claude Code, Codex, Cursor, …).

## Before the first short

If `channel/channel.md` still contains `{placeholders}`, stop and fill it in with the user first. Every step reads it.

## If → go to → stop at

| If | Go to | Stop at |
|---|---|---|
| new short, no topic yet | [01_topic](stages/01_topic/CONTEXT.md) | user confirms the topic |
| topic set, no script | [02_script](stages/02_script/CONTEXT.md) | **Approval ①** script + hooks |
| script approved | [03_voiceover](stages/03_voiceover/CONTEXT.md) | voiceover checked |
| voiceover done | [04_visuals](stages/04_visuals/CONTEXT.md) | **Approval ②** visuals picked in the gallery |
| visuals approved | [05_build](stages/05_build/CONTEXT.md) | **Approval ③** storyboard + draft |
| storyboard approved | [06_render](stages/06_render/CONTEXT.md) | final MP4 checked |
| render done | [07_upload-package](stages/07_upload-package/CONTEXT.md) | package delivered |
| "where is short X?" | `runs/<NN>_<slug>/CONTEXT.md` (`status:` line) | report |

## What lives where

| Path | Content |
|---|---|
| `channel/channel.md` | your channel: name, language, tone, voice, series, look. The only file you must edit. |
| `rules/` | rules for every short: storytelling, reach, facts and sources |
| `stages/NN_*/CONTEXT.md` | one contract per step: inputs, process, outputs, check |
| `runs/<NN>_<slug>/` | one folder per short: record (`CONTEXT.md`), script, upload package |
| `video/` | Remotion project: TTS, word timings, gallery, composition, render |
| `tools/` | `index.py` builds `runs/_index.md`, `links.py` checks that every link resolves |

## The one rule

No step starts before the previous approval is given. Stop at ① ② ③ and wait for the user's "ok"; between approvals, do not ask, keep going.

Each step loads only the files its contract lists under Inputs. Do not load the rest.
