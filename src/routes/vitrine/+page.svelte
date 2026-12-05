<script lang="ts">
	import Search from '@lucide/svelte/icons/search';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import CategoryTabs from '#lib/components/CategoryTabs.svelte';
	import InstagramIcon from '#lib/components/InstagramIcon.svelte';
	import ProductGrid from '#lib/components/ProductGrid.svelte';
	import { INSTAGRAM_URL, STORE_NAME } from '#lib/config.ts';
	import { countLabel } from '#lib/format.ts';
	import { vitrineHref } from '#lib/links.ts';
	import { normalizeSearchText } from '#lib/search.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const MAX_SEARCH_LENGTH = 80;

	// A versão estática (sem servidor) recebe todos os produtos e filtra aqui, com a URL do
	// navegador. Até a página abrir, mostra o mesmo que veio no HTML gerado no build.
	let mounted = $state(false);
	onMount(() => (mounted = true));

	const view = $derived.by(() => {
		const { searchTexts } = data;
		if (!searchTexts || !mounted) {
			return { activeCategory: data.activeCategory, search: data.search, products: data.products };
		}

		const params = page.url.searchParams;
		const requestedCategory = params.get('categoria');
		const activeCategory =
			data.categories.find((category) => category.slug === requestedCategory)?.slug ?? null;
		const search = (params.get('busca') ?? '').slice(0, MAX_SEARCH_LENGTH);
		const words = normalizeSearchText(search).split(' ').filter(Boolean);

		const products = data.products.filter(
			(product) =>
				(!activeCategory || product.categorySlug === activeCategory) &&
				words.every((word) => searchTexts[product.slug]?.includes(word))
		);

		return { activeCategory, search, products };
	});

	// Acompanha a URL (voltar/avançar, links), mas pode ser editado enquanto a pessoa digita.
	let search = $derived(view.search);

	// Cada letra dispara uma navegação; o SvelteKit descarta as que ficaram para trás,
	// então o resultado exibido sempre corresponde ao que está no campo.
	function updateSearch() {
		goto(vitrineHref(view.activeCategory, search), {
			replace: true,
			reset: false
		});
	}

	const isFiltered = $derived(view.activeCategory !== null || view.search.trim() !== '');

	const resultLabel = $derived(
		isFiltered
			? countLabel(view.products.length, 'produto encontrado', 'produtos encontrados')
			: countLabel(view.products.length, 'produto', 'produtos')
	);
</script>

<svelte:head>
	<title>Vitrine · {STORE_NAME}</title>
	<meta
		name="description"
		content="Skincare, cabelo, protetor solar e maquiagem japonesa e coreana, com o preço da etiqueta da loja no Japão. Sob encomenda, com envio rastreado."
	/>
</svelte:head>

<div class="wrap">
	<header class="page-head">
		<h1>Vitrine</h1>
		<p class="lead">Skincare japonês e coreano das lojas do Japão, sempre sob encomenda.</p>

		<!-- A legenda explica uma vez o que cada etiqueta quer dizer, em vez de repetir em cada produto. -->
		<div class="legend">
			<p>
				<span class="sample" aria-hidden="true">¥</span>
				<span>O preço é o <strong>da etiqueta da loja</strong>, já com imposto.</span>
			</p>
			<p>
				<span class="sample reference" aria-hidden="true">¥</span>
				<span>
					<strong>Preço de referência</strong> é o valor das lojas online do Japão. Nesses produtos, o
					valor exato é confirmado no orçamento, antes do pagamento.
				</span>
			</p>
		</div>
	</header>

	<div class="toolbar">
		<form
			class="search"
			method="GET"
			action={vitrineHref(null)}
			role="search"
			onsubmit={(event) => {
				event.preventDefault();
				updateSearch();
			}}
		>
			{#if view.activeCategory}
				<input type="hidden" name="categoria" value={view.activeCategory} />
			{/if}
			<label class="visually-hidden" for="busca">Buscar produto ou marca</label>
			<Search aria-hidden="true" />
			<input
				id="busca"
				name="busca"
				type="search"
				bind:value={search}
				oninput={updateSearch}
				placeholder="Buscar produto ou marca"
				autocomplete="off"
				maxlength="80"
			/>
		</form>

		<CategoryTabs
			categories={data.categories}
			active={view.activeCategory}
			hrefFor={(slug) => vitrineHref(slug, search)}
			keepScroll
		/>
	</div>

	<p class="result-count" role="status">{resultLabel}</p>

	{#if view.products.length > 0}
		<h2 class="visually-hidden">Produtos</h2>
		<ProductGrid products={view.products} eagerCount={4} />
	{:else}
		<div class="empty">
			<h2>Não encontrei esse produto na vitrine</h2>
			<p>
				Confira se o nome está certo ou tente outra palavra. Se mesmo assim não aparecer, me mande a
				foto ou o link no direct: eu procuro nas lojas do Japão.
			</p>
			<a class="btn btn-primary" href={INSTAGRAM_URL} target="_blank" rel="external noopener">
				<InstagramIcon />Procurar pelo direct
			</a>
		</div>
	{/if}
</div>

<style>
	.legend {
		display: grid;
		gap: 8px;
		max-width: 62ch;
		margin-top: 18px;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.legend p {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}

	.legend strong {
		font-weight: 700;
		color: var(--ink);
	}

	.sample {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 26px;
		height: 22px;
		border: 1.5px solid var(--ink);
		background: var(--white);
		font-family: var(--font-display);
		font-size: 0.8125rem;
		line-height: 1;
		color: var(--ink);
	}

	.sample.reference {
		border-style: dashed;
	}

	/* No celular a linha de baixo da barra vai de uma borda à outra da tela, como a lista de
	   categorias que rola de lado. */
	.toolbar {
		display: grid;
		gap: 12px;
		margin: 24px calc(var(--gutter) * -1) 0;
		padding: 0 var(--gutter);
		border-bottom: 1px solid var(--line);
	}

	.search {
		position: relative;
	}

	.search :global(svg) {
		position: absolute;
		top: 50%;
		left: 14px;
		width: 19px;
		height: 19px;
		color: var(--ink-soft);
		transform: translateY(-50%);
		pointer-events: none;
	}

	.search input {
		padding-left: 44px;
	}

	.result-count {
		margin: 20px 0 14px;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.empty {
		max-width: 560px;
		padding: 28px 0 8px;
	}

	.empty h2 {
		font-size: 1.5rem;
	}

	.empty p {
		margin: 10px 0 22px;
		color: var(--ink-soft);
	}

	@media (min-width: 640px) {
		.toolbar {
			margin: 24px 0 0;
			padding: 0;
		}
	}

	/* Nas telas largas a busca e as categorias ficam numa barra que acompanha a rolagem. */
	@media (min-width: 960px) {
		.toolbar {
			position: sticky;
			top: var(--header-height);
			z-index: 5;
			grid-template-columns: 300px minmax(0, 1fr);
			align-items: center;
			gap: 24px;
			margin-top: 32px;
			padding: 10px 0;
			background: var(--paper);
		}

		.result-count {
			margin: 24px 0 18px;
		}
	}
</style>
