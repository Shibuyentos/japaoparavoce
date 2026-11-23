<script lang="ts">
	import ShoppingBag from '@lucide/svelte/icons/shopping-bag';
	import UserRound from '@lucide/svelte/icons/user-round';
	import { resolve } from '$app/paths';
	import { STORE_NAME } from '#lib/config.ts';
	import { CUSTOMER } from '#lib/demo/scenario.ts';
</script>

<header class="site">
	<div class="wrap wrap-wide bar">
		<a class="brand" href={resolve('/demo')}>
			<img src="/images/site/icone-192.webp" alt="" width="36" height="36" />
			<span>{STORE_NAME}</span>
		</a>
		<nav aria-label="Conta da cliente">
			<a class="link" href={resolve('/demo/cliente/link')}>Pedir por link</a>
			<span class="link account"><UserRound aria-hidden="true" />Olá, {CUSTOMER.firstName}</span>
			<a class="order" href={resolve('/demo/cliente')}>
				<ShoppingBag aria-hidden="true" />Meu pedido
			</a>
		</nav>
	</div>
</header>

<style>
	.site {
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
		justify-content: space-between;
		gap: 12px;
		min-height: var(--header-height);
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		font-family: var(--font-display);
		font-size: 1.0625rem;
		color: var(--ink);
		text-decoration: none;
	}

	.brand span {
		display: none;
	}

	nav {
		display: flex;
		align-items: center;
		gap: 4px;
	}

	.link,
	.order {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 44px;
		padding: 6px 10px;
		font-size: 0.9375rem;
		color: var(--ink);
		text-decoration: none;
	}

	.order {
		border: 1.5px solid var(--ink);
		border-radius: var(--radius);
		font-weight: 700;
	}

	.link :global(svg),
	.order :global(svg) {
		width: 19px;
		height: 19px;
	}

	.account {
		display: none;
	}

	@media (min-width: 700px) {
		.brand span,
		.account {
			display: inline-flex;
		}
	}
</style>
