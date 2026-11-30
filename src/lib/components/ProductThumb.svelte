<script lang="ts">
	import ProductImage from './ProductImage.svelte';

	let { image, name, size = 64 }: { image: string | null; name: string; size?: number } = $props();
</script>

<!-- Uma prateleira pequena: a foto em pé sobre a linha de tinta, como na vitrine. -->
<div class="thumb" style:width="{size}px">
	<ProductImage {image} {name} decorative />
</div>

<style>
	.thumb {
		flex: none;
		border-bottom: 2px solid var(--ink);
	}

	/* Na miniatura não cabe o texto "Foto em breve", fica só o contorno. */
	.thumb :global(.placeholder span) {
		display: none;
	}
</style>
