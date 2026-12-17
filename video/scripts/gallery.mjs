// Clickable gallery for approval ②: candidates per scene, the human clicks one per scene.
// Usage: node scripts/gallery.mjs <shortId>
// Reads public/shorts/<shortId>/candidates.json, writes out/<shortId>/gallery.html.
// The picks come back via the "Copy picks" button or, for an agent driving the browser, window.kitPicks().
//
// candidates.json:
// {"scenes": [{"id": "s1", "line": "sentence of the voiceover", "want": "what the picture must show",
//   "candidates": [{"url": "https://…jpg or .mp4", "thumb": "optional preview url", "credit": "author", "license": "CC0", "source": "page url"}]}]}
import fs from 'node:fs';
import path from 'node:path';

const [, , id] = process.argv;
if (!id) {
	console.error('Usage: node scripts/gallery.mjs <shortId>');
	process.exit(1);
}
const {scenes} = JSON.parse(fs.readFileSync(path.join('public', 'shorts', id, 'candidates.json'), 'utf8'));
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const isVideo = (u) => /\.(mp4|webm|mov)(\?|$)/i.test(u);

const html = `<!doctype html><meta charset="utf-8"><title>Pick visuals – ${esc(id)}</title>
<style>
body{font:15px system-ui,sans-serif;background:#111;color:#eee;margin:24px}
h2{font-size:17px;margin:28px 0 4px}.line{color:#bbb;margin:0 0 10px}.want{color:#8cf;font-size:13px}
.row{display:flex;gap:12px;flex-wrap:wrap}.c{width:180px;cursor:pointer;border:3px solid transparent;border-radius:8px;padding:4px;background:#1c1c1c}
.c img,.c video{width:100%;height:320px;object-fit:cover;border-radius:4px;background:#000}.c small{display:block;color:#999;margin-top:4px;word-break:break-all}
.c.on{border-color:#fbd206}.n{font-weight:700}textarea{width:560px;height:38px;background:#1c1c1c;color:#eee;border:1px solid #333;margin-top:6px}
#bar{position:sticky;top:0;background:#111;padding:10px 0;z-index:2}button{font-size:15px;padding:8px 16px}
</style>
<div id="bar"><b>${esc(id)}</b> – click one candidate per scene, add notes, then <button onclick="copyPicks()">Copy picks</button> <span id="st"></span></div>
${scenes
	.map(
		(s) => `<h2>${esc(s.id)}</h2><p class="line">“${esc(s.line)}”<br><span class="want">${esc(s.want)}</span></p><div class="row">${s.candidates
			.map((c, i) => {
				const src = c.thumb || c.url;
				const media = isVideo(src) ? `<video src="${esc(src)}" muted loop autoplay playsinline></video>` : `<img src="${esc(src)}" loading="lazy">`;
				return `<div class="c" data-s="${esc(s.id)}" data-i="${i}" onclick="pick(this)">${media}<small><span class="n">#${i + 1}</span> ${esc(c.credit)} · ${esc(c.license)}</small></div>`;
			})
			.join('')}</div><textarea data-note="${esc(s.id)}" placeholder="note for ${esc(s.id)} (optional)"></textarea>`,
	)
	.join('\n')}
<script>
const SCENES = ${JSON.stringify(scenes)};
const picks = {};
function pick(el){document.querySelectorAll('.c[data-s="'+el.dataset.s+'"]').forEach(x=>x.classList.remove('on'));el.classList.add('on');picks[el.dataset.s]=+el.dataset.i;st()}
function st(){document.getElementById('st').textContent=Object.keys(picks).length+' / '+SCENES.length+' scenes picked'}
window.kitPicks=()=>SCENES.map(s=>({scene:s.id,pick:picks[s.id]===undefined?null:{n:picks[s.id]+1,...s.candidates[picks[s.id]]},note:document.querySelector('[data-note="'+s.id+'"]').value}));
function copyPicks(){navigator.clipboard.writeText(JSON.stringify(window.kitPicks(),null,1));document.getElementById('st').textContent='copied – paste it into the chat'}
st();
</script>`;

const out = path.join('out', id, 'gallery.html');
fs.mkdirSync(path.dirname(out), {recursive: true});
fs.writeFileSync(out, html);
console.log(`gallery -> ${path.resolve(out)} (${scenes.length} scenes)`);
