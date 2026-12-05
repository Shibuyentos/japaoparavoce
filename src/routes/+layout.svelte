<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import SiteHeader from '#lib/components/SiteHeader.svelte';
	import { STATIC_DEMO } from '#lib/demo.ts';
	import type { LayoutProps } from './$types';

	let { data, children }: LayoutProps = $props();

	// O painel tem cabeçalho próprio, em routes/admin/+layout.svelte.
	const isAdmin = $derived(page.route.id?.startsWith('/admin') ?? false);
</script>

{#if isAdmin}
	{@render children()}
{:else}
	<a class="skip" href="#conteudo">Pular para o conteúdo</a>
	{#if STATIC_DEMO}
		<p class="demo-notice">
			Versão de demonstração: a vitrine e os produtos funcionam, mas carrinho, conta e pedidos ainda
			não.
		</p>
	{/if}
	<SiteHeader cartItemCount={data.cartItemCount} user={data.user} />

	<main id="conteudo">
		{@render children()}
	</main>

	<SiteFooter />
{/if}

<style>
	.demo-notice {
		padding: 8px var(--gutter);
		background: var(--ink);
		font-size: 0.8125rem;
		line-height: 1.4;
		text-align: center;
		color: var(--white);
	}

	/* Só aparece quando recebe o foco do teclado. */
	.skip {
		position: absolute;
		top: 8px;
		left: 8px;
		z-index: 20;
		padding: 10px 14px;
		background: var(--ink);
		font-weight: 700;
		color: var(--white);
		transform: translateY(-200%);
	}

	.skip:focus {
		transform: none;
	}
</style>
