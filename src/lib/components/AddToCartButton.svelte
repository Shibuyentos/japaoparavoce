<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Plus from '@lucide/svelte/icons/plus';
	import { enhance, type SubmitFunction } from '$app/forms';
	import { STATIC_DEMO } from '#lib/demo.ts';

	type Props = {
		kind: 'product' | 'kit';
		slug: string;
		label?: string;
		// Na prateleira o botão é só o "+": o nome do produto entra no texto lido pelo leitor de tela.
		compactFor?: string;
	};

	let { kind, slug, label = 'Adicionar ao carrinho', compactFor }: Props = $props();

	const FEEDBACK_MS = 1800;

	let added = $state(false);
	let errorMessage = $state('');

	// Com JavaScript a pessoa continua na página onde está e só o contador do cabeçalho muda.
	// Sem JavaScript o formulário é enviado normalmente e o navegador abre o carrinho.
	const submit: SubmitFunction = ({ cancel }) => {
		errorMessage = '';

		// A versão estática não tem servidor para guardar o carrinho.
		if (STATIC_DEMO) {
			cancel();
			errorMessage = 'Nesta versão de demonstração o carrinho ainda não funciona.';
			return;
		}

		return async ({ result, update }) => {
			if (result.type === 'failure') {
				errorMessage = String(result.data?.message ?? 'Não foi possível adicionar. Tente de novo.');
				return;
			}

			await update({ navigate: false });
			if (result.type === 'success') {
				added = true;
				setTimeout(() => (added = false), FEEDBACK_MS);
			}
		};
	};
</script>

<form
	method="POST"
	action={kind === 'kit' ? '/carrinho?/addKit' : '/carrinho?/add'}
	use:enhance={submit}
>
	<input type="hidden" name="slug" value={slug} />
	{#if compactFor}
		<button class="icon" class:added>
			{#if added}<Check aria-hidden="true" />{:else}<Plus aria-hidden="true" />{/if}
			<span class="visually-hidden">Adicionar {compactFor} ao carrinho</span>
		</button>
	{:else}
		<button class="btn btn-primary" class:added>
			{#if added}
				<Check aria-hidden="true" />Adicionado ao carrinho
			{:else}
				<Plus aria-hidden="true" />{label}
			{/if}
		</button>
	{/if}
	<p class="visually-hidden" role="status">{added ? 'Adicionado ao carrinho.' : ''}</p>
	<p class="error" role="alert">{errorMessage}</p>
</form>

<style>
	.btn {
		width: 100%;
	}

	.btn.added {
		background: var(--ok);
	}

	/* Na prateleira o botão pende da linha como a etiqueta de preço, e fica discreto para a foto
	   do produto ser o que chama a atenção. */
	.icon {
		position: relative;
		display: flex;
		margin-left: auto;
		align-items: center;
		justify-content: center;
		width: 46px;
		height: 46px;
		padding: 0;
		border: 0 solid var(--ink);
		border-width: 0 1.5px 1.5px;
		border-radius: 0;
		background: var(--white);
		color: var(--beni);
		cursor: pointer;
		transition:
			background-color 0.15s ease,
			color 0.15s ease;
	}

	.icon:hover {
		background: var(--beni);
		color: var(--white);
	}

	.icon.added {
		background: var(--ok);
		color: var(--white);
	}

	.icon :global(svg) {
		width: 22px;
		height: 22px;
		stroke-width: 2.5;
	}

	.error {
		margin-top: 6px;
		font-size: 0.8125rem;
		font-weight: 700;
		line-height: 1.35;
		color: var(--danger);
	}

	.error:empty {
		display: none;
	}
</style>
