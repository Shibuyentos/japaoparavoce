<script lang="ts">
	import DemoBar from '#lib/components/demo/DemoBar.svelte';
	import { demo } from '#lib/demo/state.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	demo.load();

	// Guarda o andamento no navegador a cada mudança, para um recarregar não perder a etapa.
	$effect(() => {
		demo.persist();
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<div class="demo">
	{@render children()}
</div>

<DemoBar />

<style>
	/* Espaço para a barra de controle, que fica fixa no rodapé. */
	.demo {
		min-height: 100vh;
		padding-bottom: 150px;
	}

	@media (min-width: 900px) {
		.demo {
			padding-bottom: 110px;
		}
	}
</style>
