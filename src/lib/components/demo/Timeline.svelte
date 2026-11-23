<script lang="ts" module>
	export type TimelineStep = {
		title: string;
		text: string;
		when?: string;
		done: boolean;
		current: boolean;
	};
</script>

<script lang="ts">
	import Check from '@lucide/svelte/icons/check';

	let { steps }: { steps: TimelineStep[] } = $props();
</script>

<!-- A linha do tempo do pedido: cada etapa fica registrada com a data, e nada se apaga. -->
<ol class="timeline">
	{#each steps as step (step.title)}
		<li
			class:done={step.done}
			class:current={step.current}
			aria-current={step.current ? 'step' : undefined}
		>
			<span class="mark" aria-hidden="true">
				{#if step.done}<Check />{/if}
			</span>
			<div>
				<h3>
					{step.title}
					<span class="visually-hidden">
						{step.done ? '(concluído)' : step.current ? '(agora)' : '(ainda não aconteceu)'}
					</span>
				</h3>
				<p>{step.text}</p>
				{#if step.when}<p class="when">{step.when}</p>{/if}
			</div>
		</li>
	{/each}
</ol>

<style>
	.timeline {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		display: grid;
		grid-template-columns: 28px 1fr;
		gap: 14px;
		padding-bottom: 18px;
		color: var(--ink-soft);
	}

	li:last-child {
		padding-bottom: 0;
	}

	li:not(:last-child)::before {
		content: '';
		position: absolute;
		top: 28px;
		bottom: 0;
		left: 13px;
		border-left: 2px dashed var(--sakura);
	}

	li.done:not(:last-child):has(+ li.done)::before,
	li.done:not(:last-child):has(+ li.current)::before {
		border-left-style: solid;
		border-left-color: var(--beni);
	}

	.mark {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 28px;
		height: 28px;
		border: 2px solid var(--sakura);
		border-radius: 50%;
		background: var(--paper);
	}

	.done .mark {
		border-color: var(--beni);
		background: var(--beni);
		color: var(--white);
	}

	.current .mark {
		border-color: var(--beni);
		box-shadow: 0 0 0 4px var(--blush);
	}

	.mark :global(svg) {
		width: 16px;
		height: 16px;
		stroke-width: 3;
	}

	h3 {
		padding-top: 2px;
		font-size: 1rem;
	}

	.done h3,
	.current h3 {
		color: var(--ink);
	}

	p {
		margin-top: 2px;
		font-size: 0.9375rem;
	}

	.when {
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
	}
</style>
