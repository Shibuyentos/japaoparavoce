<script lang="ts">
	import { STORE_TIME_ZONE } from '#lib/config.ts';
	import { formatDateTime } from '#lib/format.ts';
	import { ORDER_STEPS } from '#lib/order-status.ts';
	import type { OrderStatus, OrderStatusDates } from '#lib/types.ts';
	import LocalDate from './LocalDate.svelte';
	import Seal from './Seal.svelte';

	type Props = {
		status: OrderStatus;
		dates: OrderStatusDates;
		// O painel mostra as datas no horário do Japão; a loja, no fuso de quem vê.
		storeTime?: boolean;
	};

	let { status, dates, storeTime = false }: Props = $props();

	// Posição do status na sequência. Um pedido cancelado não está em nenhum passo.
	const reached = $derived(ORDER_STEPS.findIndex((step) => step.status === status));
</script>

<!-- Cada passo feito ganha o carimbo com a data em que aconteceu. Pedidos de antes das datas
     por passo mostram só o sinal de conferido. -->
<ol class="progress">
	{#each ORDER_STEPS as step, index (step.status)}
		{@const done = index <= reached}
		{@const date = dates[step.status]}
		<li
			class:done
			class:next={index === reached + 1}
			aria-current={index === reached ? 'step' : undefined}
		>
			<div class="mark">
				{#if done}
					<Seal {date} timeZone={storeTime ? STORE_TIME_ZONE : undefined} size={50} />
				{:else}
					<span class="pending" aria-hidden="true"></span>
				{/if}
			</div>
			<div class="text">
				<h3>
					{step.title}
					<span class="visually-hidden">{done ? '(feito)' : '(ainda não aconteceu)'}</span>
				</h3>
				<p>{step.text}</p>
				{#if done && date}
					<p class="when">
						{#if storeTime}{formatDateTime(date)}{:else}<LocalDate {date} />{/if}
					</p>
				{/if}
			</div>
		</li>
	{/each}
</ol>

<style>
	.progress {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		display: grid;
		grid-template-columns: 50px 1fr;
		gap: 14px;
		padding-bottom: 18px;
		color: var(--ink-soft);
	}

	li:last-child {
		padding-bottom: 0;
	}

	/* A linha que liga os passos: cheia até o próximo passo do pedido, tracejada depois. Ela sai
	   de baixo de cada marca e chega à marca seguinte, que no passo por fazer começa mais abaixo. */
	li:not(:last-child)::before {
		content: '';
		position: absolute;
		top: 40px;
		bottom: -11px;
		left: 24px;
		border-left: 2px dashed var(--sakura);
	}

	li.done::before {
		top: 52px;
	}

	li.done:not(:last-child):has(+ li.done)::before {
		bottom: 0;
	}

	li.done:not(:last-child):has(+ li.done)::before,
	li.done:not(:last-child):has(+ li.next)::before {
		border-left-style: solid;
		border-left-color: var(--beni);
	}

	.mark {
		display: flex;
		justify-content: center;
	}

	/* O círculo do passo por fazer fica na altura do centro do carimbo dos passos feitos. */
	.pending {
		width: 28px;
		height: 28px;
		margin-top: 11px;
		border: 2px solid var(--sakura);
		border-radius: 50%;
		background: var(--paper);
	}

	.next .pending {
		border-color: var(--beni);
		box-shadow: 0 0 0 4px var(--blush);
	}

	.text {
		padding-top: 14px;
	}

	h3 {
		font-size: 1rem;
	}

	.done h3,
	.next h3 {
		color: var(--ink);
	}

	p {
		margin-top: 2px;
		font-size: 0.9375rem;
		text-wrap: pretty;
	}

	.when {
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
	}
</style>
