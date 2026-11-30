<script lang="ts">
	import { productHref } from '#lib/links.ts';
	import type { ProductSummary } from '#lib/types.ts';
	import AddToCartButton from './AddToCartButton.svelte';
	import PriceTag from './PriceTag.svelte';
	import ProductImage from './ProductImage.svelte';

	type Props = {
		products: ProductSummary[];
		// Quantas fotos do começo da lista carregam sem esperar a rolagem.
		eagerCount?: number;
	};

	let { products, eagerCount = 0 }: Props = $props();
</script>

<!-- Cada fileira é uma prateleira: os produtos ficam em pé sobre a linha e a etiqueta de preço
     fica pendurada embaixo dela. -->
<ul class="shelf">
	{#each products as product, index (product.slug)}
		<li>
			<div class="photo">
				<ProductImage
					image={product.image}
					name={product.name}
					eager={index < eagerCount}
					decorative
				/>
				{#if product.isLimitedEdition}
					<span class="limited">Edição limitada</span>
				{/if}
			</div>
			<div class="edge">
				<h3><a href={productHref(product.slug)}>{product.name}</a></h3>
				<div class="price">
					<PriceTag
						priceJpy={product.priceJpy}
						priceBrlCents={product.priceBrlCents}
						priceType={product.priceType}
					/>
					<div class="add">
						<AddToCartButton kind="product" slug={product.slug} compactFor={product.name} />
					</div>
				</div>
			</div>
		</li>
	{/each}
</ul>

<style>
	.shelf {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		row-gap: 20px;
		/* No celular a prateleira vai de uma borda à outra da tela. */
		margin: 0 calc(var(--gutter) * -1);
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		display: flex;
		flex-direction: column;
	}

	.photo {
		position: relative;
		padding: 0 18px;
	}

	.limited {
		position: absolute;
		top: 4px;
		left: 12px;
		padding: 3px 8px;
		background: var(--tag-yellow);
		font-size: 0.75rem;
		font-weight: 700;
		line-height: 1.3;
		color: var(--ink);
		transform: rotate(-3deg);
	}

	/* A borda de cima é a prateleira. Sem espaço entre as colunas, ela segue contínua na fileira. */
	.edge {
		flex: 1;
		display: flex;
		flex-direction: column;
		padding: 0 12px;
		border-top: 2px solid var(--ink);
	}

	/* No código o nome vem antes do preço, para o leitor de tela dizer qual é o produto antes do
	   valor. Na tela a etiqueta e o "+" sobem e ficam pendurados na prateleira. */
	.price {
		order: -1;
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		justify-content: space-between;
		gap: 8px;
	}

	/* A etiqueta deixa sempre lugar para o "+": quando falta largura, o texto dela é que quebra.
	   Só a mensagem de erro do botão, que precisa da linha inteira, leva o "+" para baixo. */
	.price :global(.tag) {
		max-width: calc(100% - 54px);
	}

	/* Fica acima do link que cobre o produto inteiro, senão o toque no botão abriria o produto. */
	.add {
		position: relative;
		z-index: 1;
		max-width: 100%;
	}

	h3 {
		margin-top: 8px;
		font-size: 0.9375rem;
		font-weight: 500;
		line-height: 1.35;
		text-wrap: pretty;
	}

	h3 a {
		display: -webkit-box;
		overflow: hidden;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		-webkit-box-orient: vertical;
		color: var(--ink);
		text-decoration: none;
	}

	/* O link do nome cobre o produto inteiro, então qualquer toque abre a página dele. */
	h3 a::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	li:hover h3 a {
		text-decoration: underline;
	}

	h3 a:focus-visible {
		outline: none;
	}

	/* O foco contorna o produto inteiro por dentro da borda, porque no celular as colunas encostam
	   nas bordas da tela. O contorno fica no link que cobre o produto, que está acima da foto. */
	h3 a:focus-visible::after {
		outline: 2px solid var(--ink);
		outline-offset: -2px;
	}

	@media (min-width: 640px) {
		.shelf {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			row-gap: 36px;
			margin: 0;
		}

		.photo {
			padding: 0 24px;
		}
	}

	@media (min-width: 960px) {
		.shelf {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}

		.edge {
			padding: 0 16px;
		}
	}
</style>
