<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import type { ResolvedPathname } from '$app/types';
	import { formatWaiting } from '#lib/format.ts';
	import type { QueueStatus } from '#lib/types.ts';

	type Props = {
		label: string;
		hint: string;
		queue: QueueStatus;
		href: ResolvedPathname;
		// A fila depende da loja (responder, comprar): com pedidos parados, ela pede atenção.
		needsAction?: boolean;
	};

	let { label, hint, queue, href, needsAction = false }: Props = $props();
</script>

<!-- A linha fica entre fios, sem borda de cartão: é a seta que avisa que tocar nela abre os
     pedidos daquele status. -->
<a
	class="tile"
	class:attention={needsAction && queue.count > 0}
	class:empty={queue.count === 0}
	{href}
>
	<span class="count">{queue.count}</span>
	<span class="label">{label}</span>
	<span class="hint">
		{#if queue.count > 0 && queue.oldestSince}
			O mais antigo está aqui {formatWaiting(queue.oldestSince)}
		{:else}
			{hint}
		{/if}
	</span>
	<span class="arrow"><ArrowRight aria-hidden="true" /></span>
</a>

<style>
	.tile {
		display: grid;
		grid-template-columns: minmax(44px, auto) minmax(0, 1fr) auto;
		grid-template-areas:
			'count label arrow'
			'count hint  arrow';
		column-gap: 12px;
		align-items: center;
		min-height: 66px;
		padding: 10px 10px 10px 6px;
		border-bottom: 1px solid var(--line);
		color: var(--ink);
		text-decoration: none;
	}

	.attention {
		background: var(--blush);
		box-shadow: inset 3px 0 0 var(--beni);
	}

	.count {
		grid-area: count;
		font-family: var(--font-display);
		font-size: 1.75rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		line-height: 1;
		text-align: center;
	}

	.attention .count {
		color: var(--beni);
	}

	.empty .count {
		color: var(--ink-soft);
	}

	.label {
		grid-area: label;
		align-self: end;
		font-weight: 700;
		line-height: 1.3;
	}

	.tile:hover .label {
		text-decoration: underline;
		text-decoration-color: var(--beni);
		text-decoration-thickness: 1.5px;
	}

	.hint {
		grid-area: hint;
		align-self: start;
		font-size: 0.875rem;
		line-height: 1.4;
		color: var(--ink-soft);
	}

	.arrow {
		grid-area: arrow;
		display: flex;
		color: var(--ink-soft);
	}

	.tile:hover .arrow {
		color: var(--beni);
	}

	.arrow :global(svg) {
		width: 18px;
		height: 18px;
	}
</style>
