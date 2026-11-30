<script lang="ts">
	import { formatBrl, formatJpy } from '#lib/format.ts';
	import type { PriceType } from '#lib/types.ts';

	type Props = {
		priceJpy: number;
		priceBrlCents: number;
		priceType: PriceType;
		size?: 'small' | 'large';
	};

	let { priceJpy, priceBrlCents, priceType, size = 'small' }: Props = $props();
</script>

<!-- Etiqueta de borda cheia: preço conferido na loja. Tracejada: preço de referência. -->
<p class="tag {priceType} {size}">
	<span class="jpy price">{formatJpy(priceJpy)}</span>
	<span class="brl">
		<span aria-hidden="true">≈</span><span class="visually-hidden">aproximadamente</span>
		{formatBrl(priceBrlCents)}
	</span>
	{#if priceType === 'reference'}
		<span class="kind">preço de referência</span>
	{/if}
</p>

<style>
	/* Sem a borda de cima, a etiqueta fica pendurada na linha que passa logo acima dela. A largura
	   zero, e não só o estilo, mantém o topo aberto também na etiqueta tracejada. */
	.tag {
		display: inline-flex;
		flex-direction: column;
		padding: 6px 10px 7px;
		border: 0 solid var(--ink);
		border-width: 0 1.5px 1.5px;
		background: var(--white);
		line-height: 1.2;
	}

	.reference {
		border-style: dashed;
	}

	/* Nas telas mais estreitas o valor encolhe um pouco para a etiqueta e o "+" caberem lado a lado. */
	.jpy {
		font-family: var(--font-display);
		font-size: clamp(1.0625rem, 5.2vw, 1.25rem);
	}

	.brl {
		font-size: 0.8125rem;
		font-weight: 500;
		white-space: nowrap;
		color: var(--ink-soft);
	}

	.kind {
		margin-top: 2px;
		font-size: 0.75rem;
		color: var(--ink-soft);
	}

	.large {
		padding: 10px 16px 12px;
	}

	.large .jpy {
		font-size: 2rem;
	}

	.large .brl {
		font-size: 1rem;
	}

	.large .kind {
		font-size: 0.875rem;
	}
</style>
