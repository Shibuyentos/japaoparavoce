<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NotaRow } from '#lib/demo/order.ts';
	import Hanko from './Hanko.svelte';

	type Props = {
		title: string;
		subtitle?: string;
		rows: NotaRow[];
		totalLabel: string;
		totalValue: string;
		brl?: string;
		brlNote?: string;
		stamp?: { kanji: string; word: string };
		children?: Snippet;
	};

	let { title, subtitle, rows, totalLabel, totalValue, brl, brlNote, stamp, children }: Props =
		$props();
</script>

<!-- A nota de cada cobrança, no mesmo desenho de recibo do resto do site. -->
<section class="nota" aria-label={title}>
	<div class="paper">
		<header>
			<h3>{title}</h3>
			{#if subtitle}<p class="subtitle">{subtitle}</p>{/if}
			{#if stamp}
				<span class="stamp"><Hanko kanji={stamp.kanji} word={stamp.word} /></span>
			{/if}
		</header>

		<dl>
			{#each rows as row, index (index)}
				<div class:changed={row.tone === 'changed'} class:refund={row.tone === 'refund'}>
					<dt>
						<span>
							{row.label}
							{#if row.detail}<span class="detail">{row.detail}</span>{/if}
						</span>
					</dt>
					<dd class:soft={row.tone === 'soft'}>{row.value}</dd>
				</div>
			{/each}
			<div class="total">
				<dt><span>{totalLabel}</span></dt>
				<dd>{totalValue}</dd>
			</div>
		</dl>

		{#if brl}
			<p class="brl">
				<strong>{brl}</strong>
				{#if brlNote}<span class="detail">{brlNote}</span>{/if}
			</p>
		{/if}

		{#if children}
			<div class="extra">{@render children()}</div>
		{/if}
	</div>
</section>

<style>
	.nota {
		filter: drop-shadow(0 1px 2px rgb(42 24 32 / 0.16));
	}

	.paper {
		padding: 18px 16px 28px;
		background: var(--white);
		font-variant-numeric: tabular-nums;
		mask: conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) 50% / 14px 100%;
	}

	header {
		position: relative;
		margin-bottom: 10px;
		padding-bottom: 10px;
		padding-right: 84px;
		border-bottom: 1.5px dashed var(--line);
	}

	h3 {
		font-family: var(--font-display);
		font-size: 1.1875rem;
	}

	.subtitle {
		margin-top: 2px;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.stamp {
		position: absolute;
		top: -6px;
		right: 0;
	}

	dl {
		margin: 0;
	}

	dl div {
		display: flex;
		align-items: baseline;
		gap: 8px;
		padding: 5px 0;
		font-size: 0.9375rem;
	}

	dt {
		flex: 1;
		display: flex;
		align-items: baseline;
		gap: 8px;
	}

	dt::after {
		content: '';
		flex: 1;
		min-width: 12px;
		border-bottom: 1.5px dotted var(--sakura);
		transform: translateY(-4px);
	}

	dd {
		flex: none;
		margin: 0;
		font-weight: 700;
		white-space: nowrap;
	}

	dd.soft {
		font-weight: 500;
		color: var(--ink-soft);
	}

	.detail {
		display: block;
		font-size: 0.8125rem;
		font-weight: 400;
		color: var(--ink-soft);
	}

	/* O que mudou desde a estimativa fica marcado, para a cliente achar sem procurar. */
	.changed {
		margin: 0 -8px;
		padding: 5px 8px;
		background: var(--warn-bg);
	}

	.changed .detail {
		color: var(--warn);
	}

	.refund dd,
	.refund dt span {
		color: var(--ok);
	}

	.total {
		margin-top: 8px;
		padding-top: 12px;
		border-top: 2px solid var(--ink);
		font-family: var(--font-display);
		font-size: 1.25rem;
	}

	.total dt::after {
		border-bottom-color: transparent;
	}

	.brl {
		text-align: right;
		color: var(--ink-soft);
	}

	.brl strong {
		font-size: 1.0625rem;
		color: var(--ink);
	}

	.extra {
		margin-top: 14px;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}
</style>
