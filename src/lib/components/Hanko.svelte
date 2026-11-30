<script lang="ts">
	type Props = {
		kanji: string;
		word: string;
	};

	let { kanji, word }: Props = $props();
</script>

<!-- Carimbo de tinta, como o hanko que fecha um recibo no Japão. -->
<span class="hanko" role="img" aria-label="Carimbo: {word}">
	<span class="kanji" aria-hidden="true">{kanji}</span>
	<span class="word" aria-hidden="true">{word}</span>
</span>

<style>
	.hanko {
		display: inline-flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 76px;
		height: 76px;
		border: 3px double var(--beni);
		border-radius: 50%;
		color: var(--beni);
		transform: rotate(-11deg);
		mix-blend-mode: multiply;
		opacity: 0.88;
		animation: carimbo 0.32s cubic-bezier(0.2, 0.9, 0.3, 1.25) both;
	}

	.kanji {
		font-family: var(--font-display);
		font-size: 1.75rem;
		font-weight: 700;
		line-height: 1;
	}

	.word {
		margin-top: 2px;
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.04em;
	}

	@keyframes carimbo {
		from {
			opacity: 0;
			transform: rotate(-11deg) scale(1.35);
		}
	}
</style>
