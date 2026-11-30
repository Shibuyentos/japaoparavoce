<script lang="ts">
	type Step = { title: string; text: string };

	let { steps }: { steps: Step[] } = $props();
</script>

<!-- Os passos ficam ligados por uma linha, como a linha do tempo do pedido: em pé no celular,
     deitada nas telas largas. -->
<ol class="steps">
	{#each steps as step, index (step.title)}
		<li>
			<span class="number" aria-hidden="true">{index + 1}</span>
			<div>
				<h3>{step.title}</h3>
				<p>{step.text}</p>
			</div>
		</li>
	{/each}
</ol>

<style>
	.steps {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li {
		position: relative;
		display: grid;
		grid-template-columns: 32px 1fr;
		gap: 14px;
		padding-bottom: 22px;
	}

	li:last-child {
		padding-bottom: 0;
	}

	li:not(:last-child)::before {
		content: '';
		position: absolute;
		top: 32px;
		bottom: 0;
		left: 15px;
		border-left: 2px dashed var(--sakura);
	}

	.number {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 32px;
		height: 32px;
		border: 2px solid var(--beni);
		border-radius: 50%;
		font-family: var(--font-display);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1;
		color: var(--beni);
	}

	h3 {
		padding-top: 5px;
	}

	p {
		margin-top: 4px;
		font-size: 0.9375rem;
		color: var(--ink-soft);
		text-wrap: pretty;
	}

	@media (min-width: 900px) {
		.steps {
			display: grid;
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 32px;
		}

		li {
			display: block;
			padding-bottom: 0;
		}

		li:not(:last-child)::before {
			top: 15px;
			right: -32px;
			bottom: auto;
			left: 32px;
			border-top: 2px dashed var(--sakura);
			border-left: none;
		}

		h3 {
			margin-top: 16px;
			padding-top: 0;
		}
	}
</style>
