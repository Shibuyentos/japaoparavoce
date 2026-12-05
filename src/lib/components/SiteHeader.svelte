<script lang="ts">
	import Menu from '@lucide/svelte/icons/menu';
	import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
	import UserRound from '@lucide/svelte/icons/user-round';
	import X from '@lucide/svelte/icons/x';
	import { afterNavigate } from '$app/navigation';
	import { asset, resolve } from '$app/paths';
	import { page } from '$app/state';
	import { INSTAGRAM_HANDLE, INSTAGRAM_URL, STORE_NAME } from '#lib/config.ts';
	import { countLabel } from '#lib/format.ts';
	import type { SessionUser } from '#lib/types.ts';
	import InstagramIcon from './InstagramIcon.svelte';

	type Props = {
		cartItemCount: number;
		user: SessionUser | null;
	};

	let { cartItemCount, user }: Props = $props();

	const firstName = $derived(user?.name.split(' ')[0]);
	const cartLabel = $derived(`Carrinho: ${countLabel(cartItemCount, 'item', 'itens')}`);

	// Os mesmos destinos aparecem na barra (telas largas) e no menu (celular).
	const links = [
		{ href: resolve('/vitrine'), label: 'Vitrine' },
		{ href: resolve('/#kits'), label: 'Kits' },
		{ href: resolve('/como-funciona'), label: 'Como funciona' },
		{ href: resolve('/endereco-no-japao'), label: 'Endereço no Japão' }
	];

	const helpLinks = [
		{ href: resolve('/como-funciona#valores'), label: 'Fretes e taxas' },
		{ href: resolve('/como-funciona#avisos'), label: 'Antes de pedir' }
	];

	let menu = $state<HTMLElement>();

	// O menu fica no layout: sem fechar, ele continuaria aberto na página seguinte.
	afterNavigate(() => {
		if (menu?.matches(':popover-open')) menu.hidePopover();
	});

	function isCurrent(href: string): boolean {
		return !href.includes('#') && page.url.pathname.startsWith(href);
	}
</script>

<header class="site-header">
	<div class="wrap bar">
		<a class="brand" href={resolve('/')}>
			<img src={asset('images/site/icone-192.webp')} alt="" width="36" height="36" />
			<span>{STORE_NAME}</span>
		</a>

		<nav class="main-nav" aria-label="Principal">
			{#each links as link (link.href)}
				<a href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>
					{link.label}
				</a>
			{/each}
		</nav>

		<div class="actions">
			<a
				class="icon-link wide-only"
				href={INSTAGRAM_URL}
				target="_blank"
				rel="external noopener"
				aria-label="Instagram {INSTAGRAM_HANDLE} (abre em outra aba)"
			>
				<InstagramIcon />
			</a>
			<a
				class="account wide-only"
				href={user ? resolve('/conta') : resolve('/entrar')}
				aria-current={isCurrent(resolve('/conta')) ? 'page' : undefined}
			>
				<UserRound aria-hidden="true" />
				<span>{user ? `Olá, ${firstName}` : 'Entrar'}</span>
			</a>
			<a
				class="cart"
				href={resolve('/carrinho')}
				aria-label={cartLabel}
				aria-current={page.url.pathname === resolve('/carrinho') ? 'page' : undefined}
			>
				<ShoppingBag aria-hidden="true" />
				<span class="cart-word">Carrinho</span>
				{#if cartItemCount > 0}
					<!-- A chave refaz o elemento a cada mudança, o que repete a animação do contador. -->
					{#key cartItemCount}
						<span class="count">{cartItemCount}</span>
					{/key}
				{/if}
			</a>
			<button class="menu-button" type="button" popovertarget="menu" aria-label="Abrir o menu">
				<Menu aria-hidden="true" />
			</button>
		</div>
	</div>
</header>

<nav id="menu" class="menu" popover bind:this={menu} aria-label="Menu">
	<div class="menu-top">
		<span class="menu-title">Menu</span>
		<button
			class="menu-button"
			type="button"
			popovertarget="menu"
			popovertargetaction="hide"
			aria-label="Fechar o menu"
		>
			<X aria-hidden="true" />
		</button>
	</div>

	<ul class="menu-main">
		{#each links as link (link.href)}
			<li>
				<a href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>
					{link.label}
				</a>
			</li>
		{/each}
	</ul>

	<ul class="menu-help">
		{#each helpLinks as link (link.href)}
			<li><a href={link.href}>{link.label}</a></li>
		{/each}
	</ul>

	<div class="menu-account">
		{#if user}
			<p>Conta de {user.name}</p>
			<a class="btn btn-quiet" href={resolve('/conta/pedidos')}>Meus pedidos</a>
			<a class="text-link" href={resolve('/conta')}>Minha conta</a>
		{:else}
			<a class="btn btn-quiet" href={resolve('/entrar')}>Entrar</a>
			<a class="text-link" href={resolve('/cadastro')}>Criar conta</a>
		{/if}
	</div>

	<a class="menu-instagram" href={INSTAGRAM_URL} target="_blank" rel="external noopener">
		<InstagramIcon />
		<span>
			Atendimento pelo direct
			<strong>{INSTAGRAM_HANDLE}</strong>
		</span>
	</a>
</nav>

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: 10;
		border-bottom: 1px solid var(--line);
		background: rgb(255 247 249 / 0.94);
		backdrop-filter: blur(6px);
	}

	.bar {
		display: flex;
		align-items: center;
		gap: 12px;
		height: var(--header-height);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		margin-right: auto;
		font-family: var(--font-display);
		font-size: 1.0625rem;
		font-weight: 700;
		white-space: nowrap;
		color: var(--ink);
		text-decoration: none;
	}

	.brand img {
		width: 36px;
		height: 36px;
	}

	.main-nav {
		display: none;
	}

	.actions {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	/* Links de texto: o sublinhado beni marca a página atual; o rosa claro, a passagem do mouse. */
	.main-nav a,
	.account {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 0 10px;
		font-size: 0.9375rem;
		font-weight: 500;
		white-space: nowrap;
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: transparent;
		text-decoration-thickness: 2px;
		text-underline-offset: 6px;
		transition: text-decoration-color 0.15s ease;
	}

	.main-nav a:hover,
	.account:hover {
		color: var(--ink);
		text-decoration-color: var(--sakura);
	}

	.main-nav a[aria-current='page'],
	.account[aria-current='page'] {
		text-decoration-color: var(--beni);
	}

	.account {
		justify-content: center;
		min-width: 44px;
	}

	.icon-link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		color: var(--ink);
	}

	.icon-link:hover {
		color: var(--beni);
	}

	.icon-link :global(svg),
	.account :global(svg) {
		width: 20px;
		height: 20px;
	}

	.cart {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 7px;
		min-width: 44px;
		min-height: 44px;
		padding: 0 10px;
		border: 1.5px solid var(--ink);
		border-radius: var(--radius);
		font-size: 0.9375rem;
		font-weight: 700;
		color: var(--ink);
		text-decoration: none;
	}

	.cart:hover,
	.cart[aria-current='page'] {
		background: var(--blush);
		color: var(--ink);
	}

	.cart :global(svg) {
		width: 19px;
		height: 19px;
	}

	.cart-word {
		display: none;
	}

	.count {
		min-width: 22px;
		padding: 0 6px;
		border-radius: 11px;
		background: var(--beni);
		font-size: 0.8125rem;
		font-variant-numeric: tabular-nums;
		line-height: 22px;
		text-align: center;
		color: var(--white);
		animation: bump 0.3s ease-out;
	}

	@keyframes bump {
		from {
			transform: scale(1.4);
		}
	}

	.menu-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 1.5px solid var(--ink);
		border-radius: var(--radius);
		background: none;
		color: var(--ink);
		cursor: pointer;
	}

	.menu-button:hover {
		background: var(--blush);
	}

	.menu-button :global(svg) {
		width: 22px;
		height: 22px;
	}

	.wide-only {
		display: none;
	}

	/* Menu do celular: uma folha que abre por cima da página, encostada na direita. */
	.menu {
		inset: 0 0 0 auto;
		width: min(100%, 380px);
		height: 100dvh;
		max-height: none;
		margin: 0;
		padding: 0 var(--gutter) 32px;
		border: none;
		background: var(--paper);
		color: var(--ink);
		overflow-y: auto;
	}

	.menu::backdrop {
		background: rgb(42 24 32 / 0.4);
	}

	.menu-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		height: var(--header-height);
	}

	.menu-title {
		font-family: var(--font-display);
		font-size: 1.25rem;
		font-weight: 700;
	}

	.menu ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.menu-main {
		border-top: 1.5px solid var(--ink);
	}

	.menu-main a {
		display: flex;
		align-items: center;
		min-height: 56px;
		border-bottom: 1px solid var(--line);
		font-size: 1.25rem;
		font-weight: 500;
		color: var(--ink);
		text-decoration: underline;
		text-decoration-color: transparent;
		text-decoration-thickness: 2px;
		text-underline-offset: 6px;
	}

	.menu-main a:hover {
		text-decoration-color: var(--sakura);
	}

	.menu-main a[aria-current='page'] {
		text-decoration-color: var(--beni);
	}

	.menu .menu-help {
		margin-top: 12px;
	}

	.menu-help a {
		display: flex;
		align-items: center;
		min-height: 44px;
		font-weight: 500;
		color: var(--ink);
	}

	.menu-account {
		display: grid;
		gap: 8px;
		justify-items: start;
		margin-top: 24px;
		padding: 16px;
		border: 1px solid var(--line);
		background: var(--white);
	}

	.menu-account p {
		font-size: 0.9375rem;
		color: var(--ink-soft);
	}

	.menu-account .btn {
		width: 100%;
	}

	.menu-instagram {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 44px;
		margin-top: 20px;
		font-size: 0.9375rem;
		color: var(--ink);
		text-decoration: none;
	}

	.menu-instagram :global(svg) {
		flex: none;
		width: 24px;
		height: 24px;
		color: var(--beni);
	}

	.menu-instagram strong {
		display: block;
		font-weight: 700;
		color: var(--beni);
	}

	@media (max-width: 379px) {
		.brand {
			gap: 8px;
			font-size: 0.9375rem;
		}

		.brand img {
			width: 32px;
			height: 32px;
		}
	}

	/* Abaixo de 360px o nome da loja não cabe ao lado do carrinho e do menu: fica só o ícone, e o
	   nome continua no link para os leitores de tela. */
	@media (max-width: 359px) {
		.brand span {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip: rect(0 0 0 0);
			white-space: nowrap;
		}
	}

	@media (min-width: 640px) {
		.cart {
			padding: 0 12px;
		}

		.cart-word {
			display: inline;
		}
	}

	@media (min-width: 960px) {
		.bar {
			gap: 16px;
		}

		.main-nav {
			display: flex;
		}

		.wide-only {
			display: inline-flex;
		}

		.actions {
			gap: 4px;
		}

		.cart {
			margin-left: 6px;
		}

		.menu-button {
			display: none;
		}
	}

	/* Até 1199px a saudação da conta não cabe ao lado dos links: fica só o ícone, que fica beni na
	   página da conta, e o texto continua como nome do link para os leitores de tela. */
	@media (max-width: 1199px) {
		.account span {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip: rect(0 0 0 0);
			white-space: nowrap;
		}

		.account:hover,
		.account[aria-current='page'] {
			color: var(--beni);
		}
	}
</style>
