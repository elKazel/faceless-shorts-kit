// Voiceover via Fish Audio. Reads FISH_API_KEY / FISH_VOICE_ID / FISH_MODEL from video/.env.
// Usage: node scripts/tts.mjs <shortId> <textFile> [speed]
// Writes public/shorts/<shortId>/voiceover.mp3 and prints duration, speech segments and words per second.
// Never prints the key.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [, , id, textFile, speed = '1.0'] = process.argv;
if (!id || !textFile) {
	console.error('Usage: node scripts/tts.mjs <shortId> <textFile> [speed]');
	process.exit(1);
}
try {
	process.loadEnvFile('.env');
} catch {
	// no .env: fall back to real environment variables
}
const {FISH_API_KEY: key, FISH_VOICE_ID: voice, FISH_MODEL: model = 's2.1-pro-free'} = process.env;
if (!key) throw new Error('FISH_API_KEY missing: copy env.example to .env and fill it in.');
if (!voice) throw new Error('FISH_VOICE_ID missing: pick a voice on fish.audio and put its id in .env.');

const text = fs.readFileSync(textFile, 'utf8').trim();
const dir = path.join('public', 'shorts', id);
fs.mkdirSync(dir, {recursive: true});
const out = path.join(dir, 'voiceover.mp3');

const res = await fetch('https://api.fish.audio/v1/tts', {
	method: 'POST',
	headers: {Authorization: `Bearer ${key}`, model, 'Content-Type': 'application/json'},
	body: JSON.stringify({text, reference_id: voice, format: 'mp3', prosody: {speed: Number(speed)}}),
});
if (!res.ok) throw new Error(`Fish Audio ${res.status}: ${await res.text()}`);
fs.writeFileSync(out, Buffer.from(await res.arrayBuffer()));
fs.writeFileSync(path.join(dir, 'voiceover.txt'), text + '\n');

const dur = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', out]).toString());
console.log(`file: ${out}\nduration: ${dur.toFixed(2)} s`);

// Speech segments between silences: a missing sentence or a long gap shows up here.
const log = (() => {
	try {
		return execFileSync('ffmpeg', ['-hide_banner', '-i', out, '-af', 'silencedetect=noise=-35dB:d=0.3', '-f', 'null', '-'], {stdio: ['ignore', 'pipe', 'pipe']}).toString();
	} catch (e) {
		return String(e.stderr ?? '');
	}
})();
let prev = 0;
for (const m of log.matchAll(/silence_(start|end): ([\d.]+)/g)) {
	const s = Number(m[2]);
	if (m[1] === 'start' && s > prev + 0.05) console.log(`speech ${prev.toFixed(2)} -> ${s.toFixed(2)}`);
	if (m[1] === 'end') prev = s;
}
if (dur > prev + 0.2) console.log(`speech ${prev.toFixed(2)} -> ${dur.toFixed(2)} (end)`);

const words = text.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;
console.log(`words: ${words} -> ${(words / dur).toFixed(2)} words/s (compare with channel/channel.md)`);
