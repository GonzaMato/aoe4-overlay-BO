<script lang="ts">
	import { getCurrentWindow, PhysicalPosition, PhysicalSize } from '@tauri-apps/api/window';
	import { onMount, tick } from 'svelte';
	import { isTauri, keepAlive, makeClickThrough, send } from '#lib/bridge.ts';
	import HudShortages from '#lib/components/HudShortages.svelte';
	import type { HudShortageDisplay } from '#lib/hud-shortages.ts';
	import type { Rectangle } from '#lib/region.ts';

	let display = $state.raw<HudShortageDisplay | null>(null);
	const boundsKey = ({ x, y, width, height }: Rectangle) => `${x},${y},${width},${height}`;

	onMount(() => {
		if (!isTauri) return;
		const window = getCurrentWindow();
		const release = keepAlive();
		let alive = true;
		let shownAt: string | null = null;
		let expiry: ReturnType<typeof setTimeout> | undefined;
		let windowQueue = Promise.resolve();

		async function place() {
			if (!alive) return;
			const bounds = display?.bounds;
			const key = bounds ? boundsKey(bounds) : null;
			if (key === shownAt) return;
			if (shownAt !== null) {
				await window.hide();
				shownAt = null;
			}
			if (!bounds) return;
			await window.setPosition(new PhysicalPosition(bounds.x, bounds.y));
			await window.setSize(new PhysicalSize(bounds.width, bounds.height));
			await tick();
			if (!alive || !display || boundsKey(display.bounds) !== key) return;
			await window.show();
			shownAt = key;
		}

		function update(next: HudShortageDisplay | null) {
			if (!alive) return;
			clearTimeout(expiry);
			const remaining = next ? next.expiresAt - Date.now() : 0;
			display = remaining > 0 ? next : null;
			// Expire locally even if the scanning window stops sending events.
			if (display) expiry = setTimeout(() => update(null), remaining);
			windowQueue = windowQueue.then(place).catch(console.error);
		}

		const listener = makeClickThrough().then(() => window.listen<HudShortageDisplay | null>(
			'hud-shortages', event => update(event.payload)
		));
		void listener.then(() => { if (alive) return send('hud-shortages-request'); }).catch(console.error);
		return () => {
			alive = false;
			release();
			clearTimeout(expiry);
			void listener.then(stop => stop(), () => {});
			void windowQueue.then(() => window.hide()).catch(console.error);
		};
	});
</script>

{#if display}
	<HudShortages cues={display.cues} language={display.language} />
{/if}
