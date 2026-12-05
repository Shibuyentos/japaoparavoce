<script lang="ts">
	import { asset, resolve } from '$app/paths';
	import { INSTAGRAM_HANDLE, INSTAGRAM_URL, STORE_NAME } from '#lib/config.ts';
	import InstagramIcon from './InstagramIcon.svelte';

	const groups = [
		{
			title: 'Loja',
			links: [
				{ href: resolve('/vitrine'), label: 'Vitrine' },
				{ href: resolve('/#kits'), label: 'Kits de skincare' },
				{ href: resolve('/carrinho'), label: 'Carrinho' }
			]
		},
		{
			title: 'Como comprar',
			links: [
				{ href: resolve('/como-funciona'), label: 'Como funciona' },
				{ href: resolve('/como-funciona#valores'), label: 'Fretes e taxas' },
				{ href: resolve('/como-funciona#avisos'), label: 'Antes de pedir' },
				{ href: resolve('/endereco-no-japao'), label: 'Endereço no Japão' }
			]
		},
		{
			title: 'Sua conta',
			links: [
				{ href: resolve('/conta/pedidos'), label: 'Meus pedidos' },
				{ href: resolve('/conta'), label: 'Minha conta' }
			]
		}
	];
</script>

<footer>
	<div class="wrap">
		<div class="top">
			<div class="about">
				<p class="name">
					<img
						src={asset('images/site/icone-192.webp')}
						alt=""
						width="48"
						height="48"
						loading="lazy"
					/>
					<span>
						{STORE_NAME}
						<!-- O nome da loja em japonês: "do Japão para você". -->
						<span class="japanese" lang="ja">日本からあなたへ</span>
					</span>
				</p>
				<p>
					Compras sob encomenda nas lojas do Japão. Produtos novos e originais, enviados com
					rastreio pelo correio japonês.
				</p>
				<a class="instagram" href={INSTAGRAM_URL} target="_blank" rel="external noopener">
					<InstagramIcon />
					<span>
						Atendimento pelo direct
						<strong>{INSTAGRAM_HANDLE}</strong>
					</span>
				</a>
			</div>

			{#each groups as group (group.title)}
				<nav aria-label={group.title}>
					<h2>{group.title}</h2>
					<ul>
						{#each group.links as link (link.href)}
							<li><a href={link.href}>{link.label}</a></li>
						{/each}
					</ul>
				</nav>
			{/each}
		</div>

		<p class="fine">
			Preços em iene, como nas lojas do Japão. Os valores em reais usam um câmbio aproximado, só
			para referência.
		</p>
	</div>
</footer>

<style>
	/* O rodapé começa num fio de tinta, como a última prateleira da página. */
	footer {
		margin-top: var(--section-gap);
		padding: 40px 0;
		border-top: 2px solid var(--ink);
		font-size: 0.9375rem;
		color: var(--ink-soft);
	}

	.top {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 28px 24px;
	}

	.about {
		grid-column: 1 / -1;
		display: grid;
		gap: 12px;
		justify-items: start;
		max-width: 40ch;
	}

	.name {
		display: flex;
		align-items: center;
		gap: 10px;
		font-family: var(--font-display);
		font-size: 1.25rem;
		font-weight: 700;
		line-height: 1.2;
		color: var(--ink);
	}

	.name img {
		width: 48px;
		height: 48px;
	}

	/* Em mincho, a serifada japonesa do aparelho, para acompanhar o nome em Kaisei Decol. */
	.japanese {
		display: block;
		margin-top: 4px;
		font-family: 'Hiragino Mincho ProN', 'Yu Mincho', 'Noto Serif CJK JP', serif;
		font-size: 0.875rem;
		font-weight: 400;
		letter-spacing: 0.12em;
		color: var(--beni);
	}

	.instagram {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		color: var(--ink);
		text-decoration: none;
	}

	.instagram :global(svg) {
		flex: none;
		width: 22px;
		height: 22px;
		color: var(--beni);
	}

	.instagram strong {
		display: block;
		font-weight: 700;
		color: var(--beni);
	}

	.instagram:hover strong {
		text-decoration: underline;
	}

	h2 {
		margin-bottom: 4px;
		font-size: 1rem;
		letter-spacing: 0;
		color: var(--ink);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	li a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		color: var(--ink);
		text-decoration: none;
	}

	li a:hover {
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: var(--beni);
	}

	.fine {
		margin-top: 32px;
		padding-top: 16px;
		border-top: 1px solid var(--line);
		font-size: 0.8125rem;
	}

	@media (min-width: 860px) {
		.top {
			grid-template-columns: 1.6fr repeat(3, 1fr);
			gap: 48px;
		}

		.about {
			grid-column: auto;
		}
	}
</style>
