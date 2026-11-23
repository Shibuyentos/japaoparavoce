<script lang="ts">
	import { resolve } from '$app/paths';
	import { STORE_NAME } from '#lib/config.ts';
	import { STAGES } from '#lib/demo/scenario.ts';
	import { demo } from '#lib/demo/state.svelte.ts';

	function start() {
		demo.restart();
	}
</script>

<svelte:head>
	<title>Demonstração do pedido · {STORE_NAME}</title>
</svelte:head>

<main id="conteudo" class="wrap intro">
	<img class="mark" src="/images/site/icone-192.webp" alt="" width="64" height="64" />
	<h1>Como o pedido vai funcionar no site</h1>
	<p class="lead">
		Esta é uma demonstração do {STORE_NAME} com o pedido acontecendo inteiro no site: do orçamento à caixa
		entregue, sem precisar do direct. Os produtos e os preços são os da vitrine; a cliente, os pagamentos,
		os pesos e as fotos são de exemplo.
	</p>

	<div class="actions">
		<a class="btn btn-primary" href={resolve('/demo/cliente')} onclick={start}>
			Começar pelo lado da cliente
		</a>
		<a class="btn btn-quiet" href={resolve('/demo/loja')}>Ver o painel da loja</a>
	</div>

	<section aria-labelledby="etapas">
		<h2 id="etapas">As {STAGES.length} etapas de um pedido</h2>
		<p class="hint">
			Na barra de baixo, "Avançar" faz a parte de quem é a vez, e "Cliente" e "Painel da loja"
			trocam de tela a qualquer momento.
		</p>
		<ol class="stages">
			{#each STAGES as stage (stage.key)}
				<li>
					<span class="title">{stage.title}</span>
					<span class="actor">
						{stage.actor === 'cliente' ? 'Cliente' : stage.actor === 'loja' ? 'Loja' : 'Correio'}
					</span>
				</li>
			{/each}
		</ol>
	</section>

	<section class="decide" aria-labelledby="decidir">
		<h2 id="decidir">O que precisa da sua resposta</h2>
		<p>
			Algumas regras só você pode confirmar: se a cobrança em duas etapas é como você trabalha, até
			quanto de aumento você absorve, os prazos que consegue cumprir e outras.
		</p>
		<a class="btn btn-quiet" href={resolve('/demo/decisoes')}>Ver as perguntas</a>
	</section>
</main>

<style>
	.intro {
		max-width: 760px;
		padding-top: 48px;
	}

	.mark {
		margin-bottom: 18px;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 24px;
	}

	section {
		margin-top: 56px;
	}

	h2 {
		font-size: clamp(1.375rem, 4.6vw, 1.75rem);
	}

	.hint {
		margin-top: 6px;
		color: var(--ink-soft);
	}

	.stages {
		margin: 18px 0 0;
		padding: 0;
		list-style: none;
		counter-reset: etapa;
		border-top: 1px solid var(--line);
	}

	.stages li {
		display: flex;
		align-items: baseline;
		gap: 12px;
		padding: 11px 0;
		border-bottom: 1px solid var(--line);
		counter-increment: etapa;
	}

	.stages li::before {
		content: counter(etapa);
		flex: none;
		width: 28px;
		font-family: var(--font-display);
		font-size: 1.125rem;
		color: var(--beni);
	}

	.title {
		flex: 1;
		font-weight: 500;
	}

	.actor {
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.decide {
		padding: 22px 20px;
		border-left: 4px solid var(--beni);
		background: var(--white);
	}

	.decide p {
		margin: 8px 0 16px;
		color: var(--ink-soft);
	}
</style>
