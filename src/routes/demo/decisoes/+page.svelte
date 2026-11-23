<script lang="ts">
	import { resolve } from '$app/paths';
	import { STORE_NAME } from '#lib/config.ts';
	import { DECISIONS } from '#lib/demo/scenario.ts';
	import { demo } from '#lib/demo/state.svelte.ts';

	let copied = $state<'ok' | 'erro' | null>(null);

	function choiceOf(key: string): string {
		return demo.decisions[key]?.choice ?? '';
	}

	function setChoice(key: string, choice: string) {
		demo.answer(key, { choice, note: demo.decisions[key]?.note ?? '' });
	}

	function setNote(key: string, note: string) {
		demo.answer(key, { choice: demo.decisions[key]?.choice ?? '', note });
	}

	const answered = $derived(DECISIONS.filter((decision) => choiceOf(decision.key)).length);

	// Texto pronto para mandar de volta pelo WhatsApp ou por e-mail.
	const summary = $derived(
		DECISIONS.map((decision, index) => {
			const option = decision.options.find((item) => item.value === choiceOf(decision.key));
			const note = demo.decisions[decision.key]?.note?.trim();
			return [
				`${index + 1}. ${decision.question}`,
				`   ${option ? option.label : 'Sem resposta'}`,
				note ? `   Obs.: ${note}` : ''
			]
				.filter(Boolean)
				.join('\n');
		}).join('\n\n')
	);

	async function copy() {
		try {
			await navigator.clipboard.writeText(summary);
			copied = 'ok';
		} catch {
			copied = 'erro';
		}
	}
</script>

<svelte:head>
	<title>O que precisa da sua resposta · {STORE_NAME}</title>
</svelte:head>

<main id="conteudo" class="wrap decisions">
	<a class="back" href={resolve('/demo')}>Voltar para a demonstração</a>
	<h1>O que precisa da sua resposta</h1>
	<p class="lead">
		A demonstração usa as respostas marcadas como sugestão. Escolha o que vale para você e, no fim,
		copie as respostas para mandar de volta.
	</p>
	<p class="progress" aria-live="polite">{answered} de {DECISIONS.length} respondidas</p>

	<ol class="list">
		{#each DECISIONS as decision (decision.key)}
			<li>
				<fieldset>
					<legend>{decision.question}</legend>
					<p class="context">{decision.context}</p>
					{#each decision.options as option (option.value)}
						<label class="choice">
							<input
								type="radio"
								name={decision.key}
								value={option.value}
								checked={choiceOf(decision.key) === option.value}
								onchange={() => setChoice(decision.key, option.value)}
							/>
							<span>
								{option.label}
								{#if option.value === decision.recommended}<span class="suggested">sugestão</span
									>{/if}
							</span>
						</label>
					{/each}
					<label class="note" for="obs-{decision.key}">Observação (opcional)</label>
					<textarea
						id="obs-{decision.key}"
						rows="2"
						maxlength="500"
						value={demo.decisions[decision.key]?.note ?? ''}
						oninput={(event) => setNote(decision.key, event.currentTarget.value)}></textarea>
				</fieldset>
			</li>
		{/each}
	</ol>

	<section class="send" aria-labelledby="enviar">
		<h2 id="enviar">Mandar as respostas</h2>
		<p>
			As respostas ficam guardadas neste navegador. Copie e cole na conversa com quem fez o site.
		</p>
		<button class="btn btn-primary" onclick={copy}>Copiar respostas</button>
		{#if copied === 'ok'}
			<p class="feedback" role="status">Respostas copiadas.</p>
		{:else if copied === 'erro'}
			<p class="feedback" role="status">
				Não deu para copiar sozinho. Selecione o texto abaixo e copie.
			</p>
			<textarea class="summary" readonly rows="10" value={summary}></textarea>
		{/if}
	</section>
</main>

<style>
	.decisions {
		max-width: 760px;
		padding-top: 32px;
	}

	.back {
		display: inline-block;
		margin-bottom: 16px;
		font-size: 0.9375rem;
	}

	.progress {
		margin-top: 12px;
		font-weight: 700;
		color: var(--beni);
	}

	.list {
		margin: 24px 0 0;
		padding: 0;
		list-style: none;
		counter-reset: pergunta;
	}

	.list li {
		padding: 20px 0;
		border-top: 1px solid var(--line);
		counter-increment: pergunta;
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		font-family: var(--font-display);
		font-size: 1.25rem;
		line-height: 1.25;
	}

	legend::before {
		content: counter(pergunta) '. ';
		color: var(--beni);
	}

	.context {
		margin: 6px 0 10px;
		color: var(--ink-soft);
	}

	.choice {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		padding: 8px 0;
		font-weight: 500;
		cursor: pointer;
	}

	.choice input {
		flex: none;
		width: 20px;
		min-height: 20px;
		height: 20px;
		margin-top: 3px;
		accent-color: var(--beni);
	}

	.suggested {
		margin-left: 6px;
		padding: 1px 8px;
		border-radius: 999px;
		background: var(--blush);
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--beni-deep);
	}

	.note {
		margin-top: 10px;
		font-size: 0.875rem;
		font-weight: 500;
		color: var(--ink-soft);
	}

	textarea {
		margin-top: 4px;
	}

	.send {
		margin-top: 24px;
		padding: 22px 20px;
		border-left: 4px solid var(--beni);
		background: var(--white);
	}

	.send h2 {
		font-size: 1.5rem;
	}

	.send p {
		margin: 8px 0 14px;
		color: var(--ink-soft);
	}

	.feedback {
		font-weight: 700;
		color: var(--ok);
	}

	.summary {
		font-size: 0.875rem;
	}
</style>
