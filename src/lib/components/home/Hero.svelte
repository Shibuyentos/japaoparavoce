<script lang="ts">
	import { asset, resolve } from '$app/paths';

	let { productCount }: { productCount: number } = $props();

	const promises = [
		{
			title: 'Só produto novo e original',
			text: 'Comprado em loja do Japão. Nada usado, nada de réplica.'
		},
		{
			title: 'Preço da etiqueta da loja',
			text: 'O valor do caixa no Japão, já com imposto.'
		},
		{
			title: 'Você aprova o total antes de pagar',
			text: 'Produto, fretes e taxa somados. Eu só compro depois do pagamento.'
		},
		{
			title: 'Envio com rastreio',
			text: 'Pelo EMS, o correio expresso do Japão, com código pra acompanhar.'
		}
	];
</script>

<section class="hero">
	<div class="wrap">
		<div class="top">
			<div class="intro">
				<h1>Eu compro no Japão e envio pra você.</h1>
				<p class="lead">
					Skincare japonês e coreano pelo preço da etiqueta da loja. Você vê o total com frete antes
					de pagar, e eu só vou às compras depois de tudo combinado.
				</p>
				<div class="actions">
					<a class="btn btn-primary" href={resolve('/vitrine')}>Ver os {productCount} produtos</a>
					<a class="btn btn-quiet" href={resolve('/como-funciona')}>Como funciona</a>
				</div>
			</div>

			<!-- A foto fica "em pé" na primeira prateleira da página, como os produtos da vitrine. -->
			<figure>
				<img
					src={asset('images/site/corredor-840.webp')}
					srcset={`${asset('images/site/corredor-480.webp')} 480w, ${asset('images/site/corredor-840.webp')} 840w`}
					sizes="(min-width: 960px) 420px, 100vw"
					width="840"
					height="1493"
					alt="Corredor de skincare de uma loja Don Quijote, com prateleiras cheias de produtos e etiquetas de preço"
					fetchpriority="high"
				/>
				<figcaption>Corredor de skincare de uma Don Quijote, no Japão.</figcaption>
			</figure>
		</div>

		<ul class="promises">
			{#each promises as promise (promise.title)}
				<li>
					<strong>{promise.title}</strong>
					{promise.text}
				</li>
			{/each}
		</ul>
	</div>
</section>

<style>
	.hero {
		padding-top: 28px;
	}

	h1 {
		max-width: 12ch;
		font-size: clamp(2.5rem, 11.5vw, 4.75rem);
		line-height: 1.02;
		letter-spacing: -0.02em;
	}

	.lead {
		max-width: 46ch;
		margin-top: 16px;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 22px;
	}

	.actions .btn {
		flex: 1 1 auto;
		padding-inline: 16px;
		white-space: nowrap;
	}

	figure {
		position: relative;
		margin: 28px calc(var(--gutter) * -1) 0;
	}

	figure img {
		width: 100%;
		height: auto;
		aspect-ratio: 5 / 4;
		object-fit: cover;
		object-position: center 62%;
	}

	/* A legenda é uma plaquinha branca sobre a foto, como as etiquetas presas na prateleira. */
	figcaption {
		position: absolute;
		left: var(--gutter);
		bottom: 12px;
		max-width: calc(100% - var(--gutter) * 2);
		padding: 4px 8px;
		background: var(--white);
		font-size: 0.75rem;
		line-height: 1.4;
		color: var(--ink);
	}

	/* O fio de tinta das promessas é a prateleira em que a foto se apoia. */
	.promises {
		display: grid;
		margin: 0 calc(var(--gutter) * -1);
		padding: 0 var(--gutter);
		border-top: 2px solid var(--ink);
		list-style: none;
	}

	.promises li {
		padding: 14px 0;
		border-bottom: 1px solid var(--line);
		font-size: 0.9375rem;
		color: var(--ink-soft);
		text-wrap: pretty;
	}

	.promises strong {
		display: block;
		font-size: 1rem;
		line-height: 1.35;
		color: var(--ink);
	}

	@media (min-width: 560px) {
		.actions .btn {
			flex: none;
		}
	}

	@media (min-width: 640px) {
		figure {
			margin: 32px 0 0;
		}

		figure img {
			aspect-ratio: 16 / 10;
		}

		figcaption {
			left: 12px;
			max-width: calc(100% - 24px);
		}

		.promises {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: 32px;
			margin: 0;
			padding: 0;
		}
	}

	@media (min-width: 960px) {
		.hero {
			padding-top: 56px;
		}

		.top {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(320px, 420px);
			gap: 56px;
			align-items: end;
		}

		.intro {
			padding-bottom: 56px;
		}

		h1 {
			font-size: clamp(3.5rem, 6.4vw, 5.75rem);
		}

		.lead {
			font-size: 1.1875rem;
		}

		figure {
			margin: 0;
		}

		figure img {
			aspect-ratio: 4 / 5;
		}

		.promises {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			gap: 32px;
		}

		.promises li {
			padding: 18px 0 0;
			border-bottom: none;
		}
	}
</style>
