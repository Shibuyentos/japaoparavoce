<script lang="ts">
	import { customerTime, storeTime } from '#lib/demo/dates.ts';
	import { demo } from '#lib/demo/state.svelte.ts';

	type Props = {
		// Quem está escrevendo nesta tela.
		as: 'cliente' | 'loja';
	};

	let { as }: Props = $props();

	let draft = $state('');

	function send(event: SubmitEvent) {
		event.preventDefault();
		demo.sendMessage(as, draft);
		draft = '';
	}

	const time = $derived(as === 'cliente' ? customerTime : storeTime);
</script>

<section class="conversation" aria-labelledby="conversa-{as}">
	<h2 id="conversa-{as}">{as === 'cliente' ? 'Conversa com a loja' : 'Conversa com a cliente'}</h2>
	<p class="hint">
		{as === 'cliente'
			? 'Respondo no horário do Japão, 12 horas à frente de Brasília. Você recebe um e-mail quando eu responder.'
			: 'A cliente recebe um e-mail quando você responde, sem o texto da mensagem.'}
	</p>

	<ol class="messages">
		{#each demo.state.messages as message (message.at)}
			<li class:mine={message.from === as}>
				<p>{message.text}</p>
				<span class="meta">
					{message.from === 'loja' ? 'Loja' : 'Ana'}, {time(new Date(message.at))}
				</span>
			</li>
		{/each}
	</ol>

	<form onsubmit={send}>
		<label for="mensagem-{as}" class="visually-hidden">Mensagem</label>
		<textarea
			id="mensagem-{as}"
			rows="2"
			maxlength="2000"
			placeholder={as === 'cliente' ? 'Escreva sua dúvida' : 'Escreva sua resposta'}
			bind:value={draft}></textarea>
		<button class="btn btn-quiet" disabled={!draft.trim()}>Enviar mensagem</button>
	</form>

	{#if as === 'cliente'}
		<p class="safety">
			A loja nunca pede pagamento por mensagem, Pix avulso ou link fora deste site. Pague só pelos
			botões do pedido.
		</p>
	{/if}
</section>

<style>
	h2 {
		font-size: 1.375rem;
	}

	.hint {
		margin-top: 4px;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.messages {
		display: grid;
		gap: 10px;
		margin: 14px 0;
		padding: 0;
		list-style: none;
	}

	li {
		max-width: 88%;
		padding: 10px 12px;
		border-radius: var(--radius);
		background: var(--white);
		box-shadow: 0 1px 2px rgb(42 24 32 / 0.12);
	}

	li.mine {
		justify-self: end;
		background: var(--blush);
		box-shadow: none;
	}

	li p {
		font-size: 0.9375rem;
	}

	.meta {
		display: block;
		margin-top: 4px;
		font-size: 0.75rem;
		color: var(--ink-soft);
		font-variant-numeric: tabular-nums;
	}

	form {
		display: grid;
		gap: 8px;
	}

	form .btn {
		justify-self: start;
	}

	.safety {
		margin-top: 12px;
		padding: 10px 12px;
		border-left: 3px solid var(--info);
		background: var(--info-bg);
		font-size: 0.8125rem;
		color: var(--info);
	}
</style>
