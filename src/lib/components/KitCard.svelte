<script lang="ts">
	import { formatBrl, formatJpy } from '#lib/format.ts';
	import { productHref } from '#lib/links.ts';
	import type { KitSummary } from '#lib/types.ts';
	import AddToCartButton from './AddToCartButton.svelte';
	import ProductImage from './ProductImage.svelte';

	let { kit }: { kit: KitSummary } = $props();
</script>

<article class="kit">
	<!-- A rotina de relance: os produtos na ordem de uso, em pé na mesma prateleira. -->
	<div class="shelf" aria-hidden="true">
		{#each kit.steps as step (step.product.slug)}
			<ProductImage image={step.product.image} name={step.product.name} decorative />
		{/each}
	</div>

	<h3>{kit.name}</h3>
	<p class="description">{kit.description}</p>

	<ol>
		{#each kit.steps as step, index (step.product.slug)}
			<li>
				<span class="number" aria-hidden="true">{index + 1}</span>
				<div class="step">
					<span class="label">{step.label}</span>
					<a href={productHref(step.product.slug)}>{step.product.name}</a>
				</div>
				<span class="price">{formatJpy(step.product.priceJpy)}</span>
			</li>
		{/each}
	</ol>

	<div class="total">
		<span>Os {kit.steps.length} produtos</span>
		<span class="price">{formatJpy(kit.totalJpy)}</span>
	</div>
	<p class="note">
		<span aria-hidden="true">≈</span><span class="visually-hidden">aproximadamente</span>
		{formatBrl(kit.totalBrlCents)}. O frete é calculado no carrinho, com o resto do pedido.
	</p>
	<AddToCartButton kind="kit" slug={kit.slug} label="Adicionar o kit ao carrinho" />
</article>

<style>
	/* O position: relative prende ao kit os textos escondidos (visually-hidden), que são
	   absolutos: sem ele, num carrossel eles escapariam da rolagem e alargariam a página. */
	.kit {
		position: relative;
		display: flex;
		flex-direction: column;
		height: 100%;
	}

	.shelf {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(0, 1fr);
		gap: 6px;
		padding: 0 4px;
		border-bottom: 2px solid var(--ink);
	}

	.shelf :global(.placeholder span) {
		display: none;
	}

	h3 {
		margin-top: 14px;
		font-family: var(--font-display);
		font-size: 1.375rem;
	}

	.description {
		margin-top: 6px;
		font-size: 0.9375rem;
		color: var(--ink-soft);
	}

	ol {
		flex: 1;
		margin: 12px 0 0;
		padding: 0;
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 20px 1fr auto;
		align-items: baseline;
		gap: 10px;
		padding: 9px 0;
	}

	li + li {
		border-top: 1px solid var(--line);
	}

	.number {
		font-family: var(--font-display);
		font-weight: 700;
		color: var(--beni);
	}

	.step {
		min-width: 0;
	}

	.label {
		display: block;
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}

	.step a {
		font-size: 0.9375rem;
		font-weight: 500;
		line-height: 1.35;
		color: var(--ink);
		text-decoration: none;
	}

	.step a:hover {
		text-decoration: underline;
	}

	li .price {
		font-size: 0.9375rem;
	}

	.total {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding-top: 10px;
		border-top: 2px solid var(--ink);
		font-weight: 700;
	}

	.total .price {
		font-family: var(--font-display);
		font-size: 1.5rem;
	}

	.note {
		margin: 2px 0 16px;
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}
</style>
