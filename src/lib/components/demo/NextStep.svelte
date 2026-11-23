<script lang="ts">
	import type { Snippet } from 'svelte';

	type Props = {
		owner: string;
		title: string;
		deadline?: string;
		children?: Snippet;
	};

	let { owner, title, deadline, children }: Props = $props();
</script>

<!-- O que falta, de quem é a vez e até quando: o topo de toda página de pedido. -->
<section class="next" aria-labelledby="proximo-passo">
	<p class="who">Próximo passo: agora é com {owner}</p>
	<h2 id="proximo-passo">{title}</h2>
	{#if deadline}<p class="deadline">{deadline}</p>{/if}
	{#if children}<div class="body">{@render children()}</div>{/if}
</section>

<style>
	.next {
		padding: 18px 18px 20px;
		border-left: 4px solid var(--beni);
		background: var(--white);
		box-shadow: 0 1px 2px rgb(42 24 32 / 0.12);
	}

	.who {
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--beni);
	}

	h2 {
		margin-top: 4px;
		font-size: clamp(1.375rem, 4.6vw, 1.75rem);
	}

	.deadline {
		margin-top: 6px;
		font-size: 0.9375rem;
		color: var(--ink-soft);
		font-variant-numeric: tabular-nums;
	}

	.body {
		margin-top: 14px;
	}
</style>
