// Render stills of a short at given seconds, plus one contact sheet, for the storyboard (approval ③).
// Usage: node scripts/stills.mjs <shortId> <t1> <t2> ...   (seconds on the video clock)
// Writes out/<shortId>/stills/*.jpg and out/<shortId>/storyboard.jpg
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';

const [, , id, ...ts] = process.argv;
if (!id || ts.length === 0) {
	console.error('Usage: node scripts/stills.mjs <shortId> <t1> <t2> ...');
	process.exit(1);
}
const dir = path.join('out', id, 'stills');
fs.rmSync(dir, {recursive: true, force: true});
fs.mkdirSync(dir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = {id};
const composition = await selectComposition({serveUrl, id: 'Short', inputProps});
for (const [i, t] of ts.entries()) {
	const frame = Math.min(composition.durationInFrames - 1, Math.round(Number(t) * composition.fps));
	const output = path.join(dir, `${String(i).padStart(2, '0')}.jpg`);
	await renderStill({serveUrl, composition, frame, output, inputProps, imageFormat: 'jpeg', scale: 0.5});
	console.log(`${t}s -> ${output}`);
}
const cols = Math.min(ts.length, 6);
const sheet = path.join('out', id, 'storyboard.jpg');
execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-start_number', '0', '-i', path.join(dir, '%02d.jpg'),'-vf', `scale=270:-1,tile=${cols}x${Math.ceil(ts.length / cols)}:padding=8:color=black`, '-frames:v', '1', sheet], {stdio: 'ignore'});
console.log(`contact sheet -> ${sheet}`);
