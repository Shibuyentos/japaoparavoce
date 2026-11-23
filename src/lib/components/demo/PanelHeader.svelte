<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<header class="panel">
	<div class="wrap bar">
		<a class="brand" href={resolve('/demo/loja')}>
			<img src="/images/site/icone-192.webp" alt="" width="32" height="32" />
			Painel
		</a>
		<nav aria-label="Painel">
			<a href="#agora">Agora</a>
			<a href="#tarefa">Tarefa</a>
			<a href="#conversa-loja">Conversas</a>
		</nav>
		<span class="who">Sessão de exemplo, no horário do Japão</span>
	</div>
</header>

<style>
	.panel {
		border-bottom: 2px solid var(--ink);
		background: var(--white);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: 16px;
		min-height: 56px;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 8px;
		font-family: var(--font-display);
		font-size: 1.125rem;
		color: var(--ink);
		text-decoration: none;
	}

	nav {
		display: flex;
		gap: 2px;
	}

	nav a {
		padding: 8px 10px;
		font-size: 0.9375rem;
		font-weight: 500;
		color: var(--ink);
		text-decoration: none;
	}

	nav a:hover {
		color: var(--beni);
	}

	.who {
		display: none;
		margin-left: auto;
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}

	@media (min-width: 800px) {
		.who {
			display: inline;
		}
	}
</style>
