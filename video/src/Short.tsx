import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Caption, createTikTokStyleCaptions} from '@remotion/captions';

export const FPS = 30;

// A scene shows one picture, clip or text card from `start` (seconds on the voiceover clock,
// the same clock as captions.json) until the next scene starts.
export type Scene = {
	start: number;
	media?: string; // file in public/shorts/<id>/: .jpg/.png/.webp or .mp4/.webm/.mov
	card?: string; // big text instead of media, e.g. a year or a number
	sub?: string; // small line under the card or a label over the media
	motion?: 'in' | 'out' | 'left' | 'right' | 'none'; // slow camera move, default "in"
	clipFrom?: number; // seconds into the clip to start from
	bw?: boolean; // black and white
};

export type ShortSpec = {
	hook?: string; // 3-5 word overlay from frame 0 (storytelling rule 1)
	badge?: string; // series badge, first 4 s, never numbered
	voiceover?: string; // e.g. "voiceover.mp3"; leave out for a silent draft
	captions?: string; // default "captions.json" (from scripts/transcribe.mjs)
	music?: string;
	musicVolume?: number; // default 0.08
	lead?: number; // seconds of picture before the voice starts, default 0.15
	endPadding?: number; // seconds after the last word, default 0.4
	duration?: number; // override the computed length
	followHint?: {at: number; text: string}; // reach rule 3: s 30-40, ~2.5 s, voiceover clock
	wordsPerPage?: number; // caption page length in ms, default 700 (about 1-3 words)
	theme?: {bg?: string; text?: string; accent?: string; font?: string};
	scenes: Scene[];
};

export type ShortProps = {id: string; spec?: ShortSpec; captions?: Caption[]};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const isVideo = (f: string) => /\.(mp4|webm|mov|m4v)$/i.test(f);
const FADE = 0.25; // seconds of crossfade into each scene

export const Short: React.FC<ShortProps> = ({id, spec, captions = []}) => {
	const frame = useCurrentFrame();
	if (!spec) return null; // filled in by calculateMetadata
	const t = frame / FPS;
	const lead = spec.lead ?? 0.15;
	const file = (f: string) => staticFile(`shorts/${id}/${f}`);
	const theme = {bg: '#0E0E10', text: '#F4F1EA', accent: '#FBD206', font: 'Inter, "Helvetica Neue", Arial, sans-serif', ...spec.theme};
	const scenes = [...spec.scenes].sort((a, b) => a.start - b.start);

	return (
		<AbsoluteFill style={{background: theme.bg, fontFamily: theme.font}}>
			{scenes.map((s, i) => {
				const from = i === 0 ? 0 : Math.round((s.start + lead) * FPS);
				const next = scenes[i + 1];
				const to = next ? Math.round((next.start + lead + FADE) * FPS) : undefined;
				return (
					<Sequence key={i} from={from} durationInFrames={to === undefined ? undefined : Math.max(1, to - from)}>
						<SceneView scene={s} src={s.media ? file(s.media) : undefined} theme={theme} fadeIn={i > 0} />
					</Sequence>
				);
			})}
			<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />

			{spec.badge && t < 4 && (
				<div style={{position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', opacity: interpolate(t, [0, 0.2, 3.6, 4], [0, 1, 1, 0], clamp)}}>
					<span style={{background: theme.accent, color: theme.bg, fontWeight: 800, fontSize: 34, letterSpacing: 3, padding: '10px 22px', textTransform: 'uppercase'}}>{spec.badge}</span>
				</div>
			)}
			{spec.hook && <Hook text={spec.hook} t={t} theme={theme} until={Math.max(2.2, (scenes[1]?.start ?? 2.2) + lead)} />}
			<Captions captions={captions} t={t - lead} pageMs={spec.wordsPerPage ?? 700} theme={theme} />
			{spec.followHint && <FollowHint text={spec.followHint.text} t={t - lead - spec.followHint.at} theme={theme} />}

			{spec.voiceover && (
				<Sequence from={Math.round(lead * FPS)}>
					<Audio src={file(spec.voiceover)} />
				</Sequence>
			)}
			{spec.music && <Audio src={file(spec.music)} volume={spec.musicVolume ?? 0.08} />}
		</AbsoluteFill>
	);
};

type Theme = {bg: string; text: string; accent: string; font: string};

const SceneView: React.FC<{scene: Scene; src?: string; theme: Theme; fadeIn: boolean}> = ({scene, src, theme, fadeIn}) => {
	const frame = useCurrentFrame();
	const t = frame / FPS;
	const p = Math.min(1, t / 6); // camera move runs over 6 s
	const opacity = fadeIn ? interpolate(t, [0, FADE], [0, 1], clamp) : 1;
	const m = scene.motion ?? 'in';
	const scale = m === 'out' ? 1.18 - 0.12 * p : m === 'none' ? 1 : 1.06 + 0.12 * (m === 'in' ? p : 0.5);
	const x = m === 'left' ? 40 - 80 * p : m === 'right' ? -40 + 80 * p : 0;
	const style: React.CSSProperties = {
		width: '100%', height: '100%', objectFit: 'cover',
		transform: `translateX(${x}px) scale(${scale})`,
		filter: scene.bw ? 'grayscale(1) contrast(1.1)' : undefined,
	};

	return (
		<AbsoluteFill style={{opacity, overflow: 'hidden', background: theme.bg}}>
			{src && (isVideo(src) ? <OffthreadVideo src={src} muted startFrom={Math.round((scene.clipFrom ?? 0) * FPS)} style={style} /> : <Img src={src} style={style} />)}
			{scene.card && (
				// Card and its sub line share the space above the captions (which start at y 1180).
				<div style={{position: 'absolute', left: 80, right: 80, top: 260, height: 860, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 36}}>
					<div style={{color: theme.accent, fontSize: Math.min(190, Math.floor(1500 / Math.max(...scene.card.split(/\s+/).map((w) => w.length)))), fontWeight: 900, lineHeight: 1, textAlign: 'center', transform: `scale(${interpolate(t, [0, 0.35], [0.85, 1], clamp)})`}}>{scene.card}</div>
					{scene.sub && <div style={{color: theme.text, fontSize: 44, fontWeight: 600, letterSpacing: 1, textAlign: 'center'}}>{scene.sub}</div>}
				</div>
			)}
			{scene.sub && !scene.card && (
				<div style={{position: 'absolute', left: 80, right: 80, top: 380, textAlign: 'center', color: theme.text, fontSize: 44, fontWeight: 600, letterSpacing: 1, textShadow: '0 2px 12px rgba(0,0,0,0.8)'}}>{scene.sub}</div>
			)}
		</AbsoluteFill>
	);
};

const Hook: React.FC<{text: string; t: number; theme: Theme; until: number}> = ({text, t, theme, until}) => {
	if (t > until) return null;
	const o = interpolate(t, [0, 0.12, until - 0.25, until], [0, 1, 1, 0], clamp);
	return (
		<div style={{position: 'absolute', top: 400, left: 70, right: 70, textAlign: 'center', opacity: o}}>
			<span style={{color: theme.text, fontSize: 92, fontWeight: 900, lineHeight: 1.05, textTransform: 'uppercase', textShadow: '0 4px 24px rgba(0,0,0,0.9)'}}>{text}</span>
		</div>
	);
};

// 1-3 words per page, the word being spoken in the accent colour. Sits above the platform UI.
const Captions: React.FC<{captions: Caption[]; t: number; pageMs: number; theme: Theme}> = ({captions, t, pageMs, theme}) => {
	// A sentence never shares a page with the next one.
	const pages = React.useMemo(() => createTikTokStyleCaptions({captions: captions.map((c) => ({...c, pageBreakAfter: /[.!?]["”']?$/.test(c.text.trim())})), combineTokensWithinMilliseconds: pageMs}).pages, [captions, pageMs]);
	const ms = t * 1000;
	const page = pages.find((pg) => ms >= pg.startMs && ms < pg.startMs + pg.durationMs);
	if (!page) return null;
	const pop = interpolate(ms - page.startMs, [0, 90], [0.9, 1], clamp);
	return (
		<div style={{position: 'absolute', top: 1180, left: 60, right: 60, textAlign: 'center', transform: `scale(${pop})`}}>
			{page.tokens.map((tok, i) => (
				<span key={i} style={{color: ms >= tok.fromMs && ms < tok.toMs ? theme.accent : theme.text, fontSize: 80, fontWeight: 900, lineHeight: 1.1, textTransform: 'uppercase', whiteSpace: 'pre-wrap', WebkitTextStroke: '3px rgba(0,0,0,0.85)', paintOrder: 'stroke', textShadow: '0 4px 18px rgba(0,0,0,0.7)'}}>
					{tok.text}
				</span>
			))}
		</div>
	);
};

const FollowHint: React.FC<{text: string; t: number; theme: Theme}> = ({text, t, theme}) => {
	if (t < 0 || t > 2.5) return null;
	const o = interpolate(t, [0, 0.25, 2.2, 2.5], [0, 1, 1, 0], clamp);
	return (
		<div style={{position: 'absolute', top: 1440, left: 0, right: 0, textAlign: 'center', opacity: o}}>
			<span style={{color: theme.text, fontSize: 36, fontWeight: 600, background: 'rgba(0,0,0,0.55)', padding: '10px 22px', borderRadius: 30}}>{text}</span>
		</div>
	);
};
