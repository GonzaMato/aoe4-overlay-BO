import type { ResolvedRule } from './advance';
import type { Language } from './i18n';
import { READING_TTL } from './overlay-status';
import type { Rectangle } from './region';
import { RESOURCES, type Resource, type Villagers } from './types';

export interface HudShortage {
	resource: Resource;
	needed: number;
}

export interface HudWorkerSample {
	counts: Villagers | null;
	workers: Rectangle;
	geometry: Rectangle;
	guide?: Rectangle | null;
	capturedAt: number;
}

export interface HudShortageDisplay {
	bounds: Rectangle;
	cues: HudShortage[];
	language: Language;
	expiresAt: number;
}

export function hudShortageDisplay(
	sample: HudWorkerSample | null,
	rule: ResolvedRule | null,
	now: number,
	enabled: boolean,
	language: Language
): HudShortageDisplay | null {
	if (!enabled || !sample?.counts || rule?.kind !== 'resources') return null;
	const { counts, workers, geometry, guide, capturedAt } = sample;
	const expiresAt = capturedAt + READING_TTL;
	if (now < capturedAt || now >= expiresAt) return null;
	const cues = RESOURCES.flatMap(resource => {
		const needed = (rule.minimum[resource] ?? 0) - counts[resource];
		return needed > 0 ? [{ resource, needed }] : [];
	});
	if (!cues.length) return null;

	// Allow for the frame to the right of the captured digits. Scale that gap
	// and the cue window with the height of the four worker rows.
	const bounds = {
		x: workers.x + workers.width + Math.round(workers.height * 0.13),
		y: workers.y,
		width: Math.round(workers.height * 0.56),
		height: workers.height
	};
	if (workers.x < geometry.x || workers.y < geometry.y || workers.height <= 0 || workers.width <= 0 ||
		bounds.x + bounds.width > geometry.x + geometry.width || bounds.y + bounds.height > geometry.y + geometry.height) return null;
	if (guide && bounds.x < guide.x + guide.width && bounds.x + bounds.width > guide.x &&
		bounds.y < guide.y + guide.height && bounds.y + bounds.height > guide.y) return null;
	return { bounds, cues, language, expiresAt };
}
