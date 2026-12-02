<script lang="ts">
	import { resourceLabel, type Language } from '#lib/i18n.ts';
	import type { HudShortage } from '#lib/hud-shortages.ts';
	import { RESOURCE_COLOR } from '#lib/resource-colors.ts';
	import { RESOURCES } from '#lib/types.ts';

	interface Props {
		cues: readonly HudShortage[];
		language: Language;
	}
	let { cues, language }: Props = $props();

	const rows = $derived(
		RESOURCES.map((resource) => ({
			resource,
			needed: cues.find((cue) => cue.resource === resource)?.needed ?? 0
		}))
	);
	const message = (needed: number) =>
		language === 'es' ? `${needed === 1 ? 'Falta' : 'Faltan'} ${needed}` : `+${needed} needed`;
</script>

<div class="hud-shortages" lang={language}>
	{#each rows as { resource, needed } (resource)}
		<div class="row" data-resource={resource}>
			{#if needed > 0}
				<span class="badge" style:--chip={RESOURCE_COLOR[resource]}><span class="resource">{resourceLabel(resource, language)}: </span>{message(needed)}</span>
			{/if}
		</div>
	{/each}
</div>

<style>
	/* Fills its own transparent window. Each row lines up with one in-game villager counter. */
	.hud-shortages {
		position: fixed;
		inset: 0;
		display: grid;
		grid-template-rows: repeat(4, minmax(0, 1fr));
		container-type: size;
		overflow: hidden;
		background: transparent;
		pointer-events: none;
		user-select: none;
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: flex-start;
		min-width: 0;
		min-height: 0;
	}
	/* Sized from the window, not from CSS pixels, so it tracks the game HUD at any DPI.
	   Height drives it; width caps it when the window is narrower than the reference.
	   No left inset: the window is placed against the game panel, so the chip sits flush
	   with it. A hairline in the resource's own colour names the row; the text stays light. */
	.badge {
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		height: min(11.5cqh, 20cqw);
		margin-left: 0;
		padding: 0 0.4em;
		border: max(1px, 0.07em) solid var(--chip, #f2b33d);
		border-radius: 0.2em;
		background: var(--bg, #12151a);
		color: #f4f6f8;
		font-family: var(--font-num, 'Barlow Condensed', system-ui, sans-serif);
		/* The width cap leaves room for the longest valid cue, "+200 needed", and wins over
		   the 9px floor that keeps the digits legible in the smallest windows. */
		font-size: min(max(9px, 8.4cqh), 18cqw);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		line-height: 1;
		white-space: nowrap;
	}
	/* Screen position names the resource visually; assistive technology needs the word. */
	.resource {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
