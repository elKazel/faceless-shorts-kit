// Final render + upload copy at -14 LUFS (the loudness YouTube, TikTok and Instagram normalise to).
// Usage: node scripts/render.mjs <shortId> [uploadDir]
// Writes out/<shortId>/short.mp4 and <uploadDir or out/<shortId>>/<shortId>_upload.mp4
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {renderMedia, selectComposition} from '@remotion/renderer';

const [, , id, uploadDir] = process.argv;
if (!id) {
	console.error('Usage: node scripts/render.mjs <shortId> [uploadDir]');
	process.exit(1);
}
const dir = path.join('out', id);
fs.mkdirSync(dir, {recursive: true});
const master = path.join(dir, 'short.mp4');
const target = uploadDir ?? dir;
fs.mkdirSync(target, {recursive: true});
const upload = path.join(target, `${id}_upload.mp4`);

const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const inputProps = {id};
const composition = await selectComposition({serveUrl, id: 'Short', inputProps});
let last = -1;
await renderMedia({
	serveUrl, composition, inputProps, codec: 'h264', crf: 18, outputLocation: master,
	onProgress: ({progress}) => {
		const p = Math.floor(progress * 10);
		if (p !== last) console.log(`render ${p * 10} %`), (last = p);
	},
});

execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', master, '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', upload], {stdio: 'inherit'});

const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,width,height', '-of', 'compact=p=0:nk=1', upload]).toString().trim();
console.log(`master -> ${master}\nupload copy -> ${upload}\n${probe}`);
if (!probe.includes('audio')) console.warn('WARNING: no audio stream in the upload copy.');
