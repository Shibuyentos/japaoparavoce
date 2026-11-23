<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { ACTOR_LABELS, STAGES } from '#lib/demo/scenario.ts';
	import { demo } from '#lib/demo/state.svelte.ts';

	const stage = $derived(STAGES[demo.stage]);

	const views = [
		{ href: resolve('/demo/cliente'), label: 'Cliente', extra: '' },
		{ href: resolve('/demo/loja'), label: 'Loja', extra: 'Painel da ' }
	];

	// Sugere a tela de quem precisa agir, para quem está apresentando não se perder.
	const suggested = $derived(
		stage.actor === 'loja' ? resolve('/demo/loja') : resolve('/demo/cliente')
	);

	function restart() {
		if (confirm('Recomeçar a demonstração do início? As respostas das decisões ficam guardadas.')) {
			demo.restart();
		}
	}
</script>

<!-- Controle de quem apresenta: fica de fora do site e do painel, sempre no rodapé da tela. -->
<aside class="bar" aria-label="Controle da demonstração">
	<div class="inner">
		<p class="where">
			<span class="tag">Demonstração</span>
			<span>
				Etapa {demo.stage + 1} de {STAGES.length}: <strong>{stage.title}</strong>
				<span class="actor">É a vez {ACTOR_LABELS[stage.actor]}.</span>
			</span>
		</p>

		<nav class="views" aria-label="Ver como">
			{#each views as view (view.href)}
				<a
					href={view.href}
					aria-current={page.url.pathname === view.href ? 'page' : undefined}
					class:suggested={view.href === suggested && page.url.pathname !== view.href}
				>
					{#if view.extra}<span class="wide">{view.extra}</span>{/if}{view.label}
				</a>
			{/each}
		</nav>

		<div class="steps">
			<button
				type="button"
				onclick={() => demo.back()}
				disabled={demo.stage === 0}
				aria-label="Voltar uma etapa"
			>
				<ChevronLeft aria-hidden="true" /><span class="wide">Voltar</span>
			</button>
			<button
				type="button"
				class="next"
				onclick={() => demo.advance()}
				disabled={demo.isLast && demo.state.deliveredConfirmed}
			>
				Avançar<ChevronRight aria-hidden="true" />
			</button>
			<button type="button" class="icon" onclick={restart} aria-label="Recomeçar a demonstração">
				<RotateCcw aria-hidden="true" />
			</button>
		</div>
	</div>
</aside>

<style>
	.bar {
		position: fixed;
		right: 0;
		bottom: 0;
		left: 0;
		z-index: 30;
		background: var(--ink);
		color: var(--white);
		box-shadow: 0 -2px 12px rgb(42 24 32 / 0.25);
	}

	.inner {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 8px 12px;
		align-items: center;
		max-width: 1320px;
		margin: 0 auto;
		padding: 10px 12px;
	}

	/* No celular só cabem os rótulos curtos; o resto aparece em telas maiores. */
	.wide {
		display: none;
	}

	.where {
		grid-column: 1 / -1;
		display: flex;
		align-items: baseline;
		gap: 10px;
		font-size: 0.875rem;
		line-height: 1.35;
	}

	.tag {
		flex: none;
		padding: 2px 8px;
		border-radius: 999px;
		background: var(--beni);
		font-size: 0.75rem;
		font-weight: 700;
	}

	.actor {
		color: var(--sakura);
	}

	.views {
		display: flex;
		gap: 4px;
	}

	.views a {
		padding: 8px 12px;
		border-radius: var(--radius);
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--white);
		text-decoration: none;
	}

	.views a[aria-current='page'] {
		background: rgb(255 255 255 / 0.14);
	}

	.views a.suggested {
		box-shadow: inset 0 0 0 1.5px var(--sakura);
	}

	.steps {
		display: flex;
		gap: 6px;
	}

	button {
		display: inline-flex;
		align-items: center;
		gap: 4px;
		min-height: 44px;
		padding: 8px 12px;
		border: 1.5px solid rgb(255 255 255 / 0.4);
		border-radius: var(--radius);
		background: none;
		font-family: inherit;
		font-size: 0.9375rem;
		font-weight: 700;
		color: var(--white);
		cursor: pointer;
	}

	button :global(svg) {
		width: 18px;
		height: 18px;
	}

	button.next {
		border-color: var(--beni);
		background: var(--beni);
	}

	button.next:hover:not(:disabled) {
		background: var(--beni-deep);
	}

	button.icon {
		padding: 8px 10px;
	}

	button:disabled {
		opacity: 0.45;
		cursor: default;
	}

	button:focus-visible,
	.views a:focus-visible {
		outline: 2px solid var(--white);
		outline-offset: 2px;
	}

	@media (min-width: 600px) {
		.inner {
			padding: 10px var(--gutter);
		}

		.wide {
			display: inline;
		}
	}

	@media (min-width: 900px) {
		.inner {
			grid-template-columns: 1fr auto auto;
		}

		.where {
			grid-column: auto;
		}
	}
</style>
