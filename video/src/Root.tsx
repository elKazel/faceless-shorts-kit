import {Composition, staticFile} from 'remotion';
import type {Caption} from '@remotion/captions';
import {FPS, Short, ShortProps, ShortSpec} from './Short';

// One composition for every short. Pick the short with --props='{"id":"<folder in public/shorts>"}'.
export const Root: React.FC = () => (
	<Composition
		id="Short"
		component={Short}
		width={1080}
		height={1920}
		fps={FPS}
		durationInFrames={FPS * 10}
		defaultProps={{id: 'example'} as ShortProps}
		calculateMetadata={async ({props}) => {
			const base = `shorts/${props.id}/`;
			const load = async (file: string) => {
				const res = await fetch(staticFile(base + file));
				if (!res.ok) throw new Error(`Missing public/${base}${file} (HTTP ${res.status})`);
				return res.json();
			};
			const spec: ShortSpec = await load('short.json');
			const captions: Caption[] = await load(spec.captions ?? 'captions.json');
			const lastWord = captions.length ? captions[captions.length - 1].endMs / 1000 : 0;
			const lastScene = spec.scenes.length ? spec.scenes[spec.scenes.length - 1].start + 2 : 0;
			// Length follows the voice: last spoken word + padding, unless short.json sets "duration".
			const seconds = spec.duration ?? Math.max(lastWord, lastScene) + (spec.lead ?? 0.15) + (spec.endPadding ?? 0.4);
			return {durationInFrames: Math.ceil(seconds * FPS), props: {...props, spec, captions}};
		}}
	/>
);
