// Word-level timestamps for a voiceover via local whisper.cpp (downloads itself on first run).
// Usage: node scripts/transcribe.mjs <shortId> [model]
// model: medium.en (default, English) or medium / small / large-v3 for other languages.
// Writes public/shorts/<shortId>/captions.json and prints every word with its start time.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {downloadWhisperModel, installWhisperCpp, toCaptions, transcribe} from '@remotion/install-whisper-cpp';

const [, , id, model = 'medium.en'] = process.argv;
if (!id) {
	console.error('Usage: node scripts/transcribe.mjs <shortId> [model]');
	process.exit(1);
}
const dir = path.join('public', 'shorts', id);
const input = path.join(dir, 'voiceover.mp3');
const output = path.join(dir, 'captions.json');

const whisperPath = path.resolve('whisper.cpp');
const version = '1.5.5';
await installWhisperCpp({to: whisperPath, version, printOutput: false});
await downloadWhisperModel({model, folder: whisperPath, printOutput: false});

const wav = path.resolve('out', 'tmp_16k.wav');
fs.mkdirSync(path.dirname(wav), {recursive: true});
execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', input, '-ar', '16000', '-ac', '1', wav]);

const whisperCppOutput = await transcribe({inputPath: wav, whisperPath, whisperCppVersion: version, model, tokenLevelTimestamps: true, printOutput: false});
const captions = [];
// whisper.cpp emits punctuation as its own token: glue it to the word before.
for (const c of toCaptions({whisperCppOutput}).captions) {
	const prev = captions[captions.length - 1];
	if (prev && /^[\s.,!?;:…"'”)]+$/.test(c.text)) Object.assign(prev, {text: prev.text + c.text.trim(), endMs: Math.max(prev.endMs, c.endMs)});
	else captions.push(c);
}
fs.writeFileSync(output, JSON.stringify(captions, null, 1));
fs.rmSync(wav);
console.log(`words: ${captions.length} -> ${output}`);
console.log(captions.map((c) => `${(c.startMs / 1000).toFixed(2)} ${c.text.trim()}`).join('\n'));
console.log('Check: whisper sometimes doubles a word or drops the last one. Compare with voiceover.txt and fix captions.json by hand.');
