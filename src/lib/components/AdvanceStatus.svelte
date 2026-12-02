<script lang="ts">
 import { locale } from '#lib/i18n.ts';
 import { advancementStatus, type AutomationContext } from '#lib/overlay-status.ts';
 import { advanceLabel, type ResolvedRule } from '#lib/advance.ts';
 import { prettyHotkey } from '#lib/hotkeys.ts';
 let {rule,context,nextKey='PageDown',compact=false,showTarget=false}:{rule:ResolvedRule;context:AutomationContext;nextKey?:string;compact?:boolean;showTarget?:boolean}=$props();
 const status=$derived(advancementStatus(rule,context,prettyHotkey(nextKey,$locale),$locale));
 // A resource minimum that stays on screen while waiting, manual or compact.
 const target=$derived(showTarget&&rule.kind==='resources'?advanceLabel(rule,$locale):'');
 // While automatic, the status detail is that same minimum: print it once.
 const detail=$derived(status.detail===target?'':status.detail);
</script>
<div class="advance-status" class:compact class:with-target={!!target} title={status.detail}>
 {#if target}<span class="target"><span class="target-name">{$locale==='es'?'Mínimo':'Minimum'}</span>{#each target.split(' · ') as part,i}{#if i}<span class="target-name" aria-hidden="true">·</span>{/if}<b>{part}</b>{/each}</span>{/if}
 <span class="badge" class:automatic={status.kind==='auto'} class:paused={status.kind==='paused'}><span aria-hidden="true">{status.kind==='manual'?'›':status.kind==='paused'?'Ⅱ':'»'}</span> {status.label}</span>
 {#if !compact && detail}<span class="detail">{detail}</span>{/if}
</div>
<style>
 .advance-status{display:flex;align-items:center;flex-wrap:wrap;gap:6px 9px;margin-top:12px;font-size:11px;line-height:16px}.badge{display:inline-flex;align-items:center;gap:4px;flex:none;border:1px solid var(--line-strong);border-radius:4px;padding:2px 7px;color:var(--soft);background:var(--bg);font-weight:600}.badge>span{font-size:14px}.automatic{border-color:var(--accent);color:var(--accent);background:color-mix(in srgb,var(--accent) 9%,var(--bg))}.paused{border-style:dashed}.detail{color:var(--soft)}.compact{margin:0;display:inline-flex}.compact .badge{font-size:10px;line-height:14px;padding:0 5px}
 .target{display:flex;flex:0 0 100%;flex-wrap:wrap;align-items:baseline;gap:0 6px;font-size:14px;line-height:20px;color:var(--text);font-variant-numeric:tabular-nums}.target b{font-weight:600;white-space:nowrap}.target-name{color:var(--dim)}
 .compact.with-target{flex-wrap:wrap;white-space:normal;gap:4px}.compact .target{font-size:13px;line-height:18px}
</style>
