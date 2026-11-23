<script lang="ts">
	type Props = {
		kind: 'bag' | 'box-open' | 'box-scale' | 'qr';
		label: string;
		code?: string;
		weight?: string;
	};

	let { kind, label, code = '', weight = '' }: Props = $props();

	// Padrão fixo de quadradinhos: lembra um QR, mas não aponta para nada.
	const qrCells = Array.from({ length: 121 }, (_, index) => {
		const x = index % 11;
		const y = Math.floor(index / 11);
		const finder = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7);
		return { x, y, on: finder || (x * 7 + y * 13 + x * y) % 5 < 2 };
	});
</script>

<!-- Ilustração no lugar da foto real, que na versão de verdade sai da câmera do celular. -->
<figure class="illustration">
	<svg viewBox="0 0 240 160" role="img" aria-label={label}>
		<rect width="240" height="160" fill="var(--blush)" />
		{#if kind === 'bag'}
			<rect
				x="62"
				y="34"
				width="116"
				height="104"
				rx="6"
				fill="#ffffff"
				fill-opacity="0.7"
				stroke="var(--ink)"
				stroke-width="2"
			/>
			<line x1="62" y1="48" x2="178" y2="48" stroke="var(--ink)" stroke-width="2" />
			<rect
				x="78"
				y="62"
				width="22"
				height="58"
				rx="4"
				fill="var(--sakura)"
				stroke="var(--ink)"
				stroke-width="1.5"
			/>
			<rect
				x="106"
				y="74"
				width="18"
				height="46"
				rx="3"
				fill="#ffffff"
				stroke="var(--ink)"
				stroke-width="1.5"
			/>
			<rect
				x="130"
				y="58"
				width="30"
				height="62"
				rx="6"
				fill="var(--sakura)"
				stroke="var(--ink)"
				stroke-width="1.5"
			/>
			<rect
				x="96"
				y="124"
				width="48"
				height="12"
				fill="var(--white)"
				stroke="var(--beni)"
				stroke-width="1.5"
			/>
			<text x="120" y="133" text-anchor="middle" font-size="8" font-weight="700" fill="var(--beni)"
				>{code}</text
			>
		{:else if kind === 'box-open'}
			<path
				d="M50 70 L120 50 L190 70 L190 130 L120 150 L50 130 Z"
				fill="#e9c9a1"
				stroke="var(--ink)"
				stroke-width="2"
			/>
			<path d="M50 70 L120 90 L190 70" fill="none" stroke="var(--ink)" stroke-width="2" />
			<line x1="120" y1="90" x2="120" y2="150" stroke="var(--ink)" stroke-width="2" />
			<path d="M50 70 L28 52 L98 32 L120 50" fill="#f3dcbc" stroke="var(--ink)" stroke-width="2" />
			<rect
				x="78"
				y="58"
				width="16"
				height="26"
				rx="3"
				fill="var(--sakura)"
				stroke="var(--ink)"
				stroke-width="1.5"
			/>
			<rect
				x="100"
				y="52"
				width="14"
				height="30"
				rx="3"
				fill="#ffffff"
				stroke="var(--ink)"
				stroke-width="1.5"
			/>
			<rect
				x="132"
				y="56"
				width="20"
				height="28"
				rx="4"
				fill="var(--sakura)"
				stroke="var(--ink)"
				stroke-width="1.5"
			/>
		{:else if kind === 'box-scale'}
			<rect
				x="56"
				y="128"
				width="128"
				height="14"
				rx="3"
				fill="#ffffff"
				stroke="var(--ink)"
				stroke-width="2"
			/>
			<rect x="92" y="131" width="56" height="9" rx="2" fill="var(--ink)" />
			<text x="120" y="138.5" text-anchor="middle" font-size="8" font-weight="700" fill="#9ff0b0"
				>{weight}</text
			>
			<path
				d="M70 66 L120 52 L170 66 L170 124 L120 128 L70 124 Z"
				fill="#e9c9a1"
				stroke="var(--ink)"
				stroke-width="2"
			/>
			<path d="M70 66 L120 80 L170 66" fill="none" stroke="var(--ink)" stroke-width="2" />
			<line x1="120" y1="80" x2="120" y2="128" stroke="var(--ink)" stroke-width="2" />
			<rect x="110" y="56" width="20" height="74" fill="#c9a37a" fill-opacity="0.55" />
		{:else}
			<rect
				x="64"
				y="14"
				width="112"
				height="132"
				rx="6"
				fill="#ffffff"
				stroke="var(--ink)"
				stroke-width="2"
			/>
			{#each qrCells as cell (cell.x * 11 + cell.y)}
				{#if cell.on}
					<rect x={76 + cell.x * 8} y={26 + cell.y * 8} width="8" height="8" fill="var(--ink)" />
				{/if}
			{/each}
		{/if}
	</svg>
	<figcaption>{label}</figcaption>
</figure>

<style>
	.illustration {
		margin: 0;
	}

	svg {
		display: block;
		width: 100%;
		height: auto;
		border-radius: var(--radius);
	}

	figcaption {
		margin-top: 6px;
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}
</style>
