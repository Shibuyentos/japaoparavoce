<script lang="ts">
	type Props = {
		label: string;
		value: string;
		// Valor que aparece na tela quando ele não pode ficar à mostra, como o CPF.
		masked?: string;
	};

	let { label, value, masked }: Props = $props();

	let revealed = $state(false);
	let copied = $state(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(value);
			copied = true;
			setTimeout(() => (copied = false), 1600);
		} catch {
			copied = false;
		}
	}
</script>

<div class="field">
	<span class="label">{label}</span>
	<span class="value">{masked && !revealed ? masked : value}</span>
	<span class="actions">
		{#if masked && !revealed}
			<button type="button" class="link" onclick={() => (revealed = true)}>Mostrar</button>
		{/if}
		<button type="button" class="copy" onclick={copy}>{copied ? 'Copiado' : 'Copiar'}</button>
	</span>
</div>

<style>
	.field {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 2px 12px;
		align-items: center;
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
	}

	.label {
		grid-column: 1 / -1;
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}

	.value {
		font-weight: 700;
		word-break: break-word;
		font-variant-numeric: tabular-nums;
	}

	.actions {
		display: flex;
		gap: 6px;
	}

	button {
		min-height: 40px;
		padding: 6px 12px;
		border: 1.5px solid var(--ink);
		border-radius: var(--radius);
		background: var(--white);
		font-family: inherit;
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--ink);
		cursor: pointer;
	}

	button.link {
		border-color: transparent;
		background: none;
		color: var(--beni);
		text-decoration: underline;
	}

	.copy:hover {
		background: var(--blush);
	}
</style>
