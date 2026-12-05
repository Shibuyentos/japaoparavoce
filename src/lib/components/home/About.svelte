<script lang="ts">
	import { asset } from '$app/paths';
	import InstagramIcon from '#lib/components/InstagramIcon.svelte';
	import { INSTAGRAM_HANDLE, INSTAGRAM_URL, STORE_NAME } from '#lib/config.ts';
</script>

<section class="about" aria-labelledby="quem-titulo">
	<div class="wrap layout">
		<!-- O corredor de skincare está no topo da página; aqui entra a fachada da loja. -->
		<figure>
			<img
				src={asset('images/site/loja-1200.webp')}
				srcset={`${asset('images/site/loja-640.webp')} 640w, ${asset('images/site/loja-1200.webp')} 1200w`}
				sizes="(min-width: 1200px) 485px, (min-width: 900px) 40vw, 100vw"
				width="1200"
				height="900"
				alt="Entrada de uma loja Don Quijote no Japão, com prateleiras cheias de produtos"
				loading="lazy"
			/>
			<figcaption>Uma Don Quijote no Japão, uma das lojas onde eu compro pra você.</figcaption>
		</figure>

		<div class="text">
			<h2 id="quem-titulo">Quem compra pra você</h2>
			<p class="lead">
				Eu moro no Japão e faço cada compra pessoalmente, em lojas como a Don Quijote. Confiro o
				preço na etiqueta, pego o produto novo na prateleira, embalo com cuidado e posto pelo
				correio daqui.
			</p>
			<p class="lead">
				É tudo comigo, do orçamento ao código de rastreio. Ficou com alguma dúvida antes de pedir? É
				só me chamar.
			</p>

			<div class="signature">
				<img
					src={asset('images/site/icone-192.webp')}
					alt=""
					width="48"
					height="48"
					loading="lazy"
				/>
				<span>
					<strong>{STORE_NAME}</strong>
					{INSTAGRAM_HANDLE}
				</span>
			</div>

			<a class="btn btn-quiet" href={INSTAGRAM_URL} target="_blank" rel="external noopener">
				<InstagramIcon />Falar comigo no direct
			</a>
		</div>
	</div>
</section>

<style>
	.about {
		margin-top: var(--section-gap);
	}

	.layout {
		display: grid;
		gap: 28px;
	}

	figure {
		margin: 0;
	}

	figure img {
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}

	figcaption {
		margin-top: 8px;
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}

	.lead + .lead {
		margin-top: 14px;
	}

	.signature {
		display: flex;
		align-items: center;
		gap: 12px;
		margin: 24px 0 20px;
		font-size: 0.9375rem;
		color: var(--ink-soft);
	}

	.signature img {
		width: 48px;
		height: 48px;
	}

	.signature strong {
		display: block;
		font-family: var(--font-display);
		font-size: 1.0625rem;
		font-weight: 700;
		line-height: 1.3;
		color: var(--ink);
	}

	@media (min-width: 900px) {
		.layout {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			gap: 72px;
			align-items: center;
		}
	}
</style>
