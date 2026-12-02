<script lang="ts">
	import { overlayTheme, overlayThemeStyle } from '#lib/overlay-theme.ts';
	import CivFlag from './CivFlag.svelte';
	import { t, locale } from '#lib/i18n.ts';
	import ResIcon from './ResIcon.svelte';
	import { deltas } from '#lib/steps.ts';
	import { RESOURCES, type Build } from '#lib/types.ts';
	import { formatTime } from '#lib/util.ts';
	import { activeTask, taskRule, isLastTask } from '#lib/subtasks.ts';
	import type { Reading } from '#lib/advance.ts';
	import type { AutomationContext } from '#lib/overlay-status.ts';
	import AdvanceStatus from './AdvanceStatus.svelte';

	interface Props {
		build: Build;
		stepIndex: number;
		subtaskIndex?: number;
		accent: string;
		civilizationColors?: boolean;
		reading?: Reading | null;
		trackingEnabled?: boolean;
		automation?: AutomationContext;
		nextKey?: string;
		elapsed?: number | null;
		showClock?: boolean;
		/** En pasos con mínimo de recursos, muestra instrucción, nota y mínimo completos. */
		showResourceTarget?: boolean;
	}
	let { build, stepIndex, subtaskIndex=0, accent, civilizationColors=false, reading=null, trackingEnabled=false, automation, nextKey='PageDown', elapsed = null, showClock = true, showResourceTarget = false }: Props = $props();

	const step = $derived(build.steps[stepIndex]);
	const task = $derived(step?activeTask(step,subtaskIndex):null);
	const rule = $derived(step?taskRule(step,subtaskIndex,build.steps[stepIndex-1]):null);
	const full = $derived(showResourceTarget && rule?.kind==='resources');
	const change = $derived(deltas(build, stepIndex));
	const changed = $derived(RESOURCES.filter((r) => change[r] !== 0));
	const clockOn = $derived(showClock && elapsed !== null);
	const late = $derived(clockOn && step?.time != null ? (elapsed as number) - step.time : null);

	const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`);
	const context=$derived(automation??{enabled:trackingEnabled,confirmed:true,live:true,hasReading:!!reading,finalTask:isLastTask(build,{step:stepIndex,task:subtaskIndex})});
</script>

<div class="bar" class:full class:civilization-theme={!!overlayTheme(build.civ, civilizationColors, accent).palette} style={overlayThemeStyle(build.civ, civilizationColors, accent)}>
	<CivFlag civ={build.civ} size={24} decorative={false}/>
	{#if !step}
		<span class="text">{$t("Este build todavía no tiene pasos.", "This build has no steps yet.")}</span>
	{:else}
		{#key step.id}
			<div class="pop">
				<span class="big">{step.pop ?? stepIndex + 1}</span>
				<span class="label">{step.pop != null ? $t("pob", "pop") : $t("paso", "step")}</span>
			</div>
		{/key}
		<span class="sep" aria-hidden="true"></span>
		<div class="main">
			<span class="action">{task?.action || $t("Sin acción cargada", "No action entered")}</span>
			{#if full && task?.note}<span class="note">{task.note}</span>{/if}
			<span class="meta">
				{$t(`Paso ${stepIndex + 1} / ${build.steps.length}`, `Step ${stepIndex + 1} / ${build.steps.length}`)}{step.subtasks?.length?$t(` · Tarea ${subtaskIndex+1}/${step.subtasks.length}`, ` · Task ${subtaskIndex+1}/${step.subtasks.length}`):''}{step.time != null
					? $t(` · objetivo ${formatTime(step.time)}`, ` · target ${formatTime(step.time)}`)
					: ''}
			</span>
			<div class="reading-line"><AdvanceStatus rule={rule!} context={context} {nextKey} showTarget={full} compact/>
			{#if trackingEnabled}<span>{$t('Leídos','Read')}: {$locale==='es'?'C':'F'} {reading?.workers.food??'—'} · {$locale==='es'?'M':'W'} {reading?.workers.wood??'—'} · {$locale==='es'?'O':'G'} {reading?.workers.gold??'—'} · {$locale==='es'?'P':'S'} {reading?.workers.stone??'—'} · {$t('Inact.','Idle')} {reading?.idle??'—'}</span>{/if}</div>
		</div>
		{#if changed.length}
			<span class="sep" aria-hidden="true"></span>
			<div class="deltas">
				{#each changed as r (r)}
					<span class="delta"><ResIcon res={r} labelled /><span class="chip">{signed(change[r])}</span></span>
				{/each}
			</div>
		{/if}
		{#if clockOn}
			<span class="sep" aria-hidden="true"></span>
			<div class="clock" class:late={late !== null && late > 0}>
				<span class="time">{formatTime(elapsed)}</span>
				{#if late !== null}
					<span class="status">{late > 0 ? `+${formatTime(late)}` : `-${formatTime(-late)}`}</span>
				{/if}
			</div>
		{/if}
	{/if}
</div>

<style>
	.reading-line{display:flex;align-items:center;flex-wrap:wrap;gap:4px 8px;font-size:10px;color:var(--dim);margin-top:4px;white-space:normal}.reading-line>span{white-space:nowrap}
	.bar.civilization-theme { background: var(--civ-surface); border-color: var(--civ-border); }
	.bar {
		display: inline-flex;
		align-items: center;
		gap: 16px;
		max-width: 680px;
		min-height: 64px;
		padding: 10px 18px;
		background: var(--bg);
		border: 1px solid var(--line);
		border-radius: 10px;
		color: var(--text);
		font-family: var(--font);
		white-space: nowrap;
	}
	.sep {
		flex: none;
		width: 1px;
		height: 36px;
		background: var(--line);
	}
	.pop {
		display: flex;
		align-items: baseline;
		gap: 6px;
		animation: pulse 0.7s ease-out;
	}
	@keyframes pulse {
		from {
			transform: scale(1.25);
		}
		to {
			transform: scale(1);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.pop {
			animation: none;
		}
	}
	.big {
		font-family: var(--font-num);
		font-size: 40px;
		line-height: 40px;
		font-weight: 600;
		color: var(--accent);
	}
	.main {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.action {
		font-size: 17px;
		line-height: 22px;
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.meta {
		font-size: 12px;
		line-height: 16px;
		color: var(--dim);
	}
	.text {
		color: var(--soft);
	}
	/* Full instruction: only the text column wraps; the other groups keep their size. */
	.full > :global(:not(.main)) {
		flex-shrink: 0;
	}
	.full .main {
		white-space: normal;
		overflow-wrap: anywhere;
	}
	.full .action {
		overflow: visible;
	}
	.note {
		margin: 1px 0 2px;
		font-size: 13px;
		line-height: 18px;
		color: var(--soft);
	}
	.deltas {
		display: flex;
		align-items: center;
		gap: 10px;
	}
	.delta {
		display: flex;
		align-items: center;
		gap: 5px;
	}
	.chip {
		padding: 0 6px;
		border-radius: 8px;
		background: var(--accent);
		font-size: 12px;
		line-height: 18px;
		font-weight: 600;
		color: var(--bg);
	}
	.clock {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		font-family: var(--font-num);
		font-variant-numeric: tabular-nums;
	}
	.clock .time {
		font-size: 20px;
		line-height: 22px;
		font-weight: 500;
	}
	.clock .status {
		font-size: 13px;
		line-height: 16px;
		color: var(--dim);
	}
	.clock.late .status {
		color: var(--late);
		font-weight: 600;
	}
</style>
