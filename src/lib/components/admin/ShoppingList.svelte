<script lang="ts">
	import { resolve } from '$app/paths';
	import ProductThumb from '#lib/components/ProductThumb.svelte';
	import type { ShoppingItem } from '#lib/types.ts';

	let { items }: { items: ShoppingItem[] } = $props();
</script>

{#if items.length === 0}
	<p class="empty">Nenhum pedido pago esperando compra.</p>
{:else}
	<ul>
		{#each items as item (item.slug)}
			<li>
				<ProductThumb image={item.image} name={item.name} size={56} />
				<div class="info">
					<strong>{item.name}</strong>
					<span class="orders">
						{item.orderCodes.length === 1 ? 'Pedido' : 'Pedidos'}
						{#each item.orderCodes as code, index (code)}
							{#if index > 0},
							{/if}<a href={resolve('/admin/pedidos/[code]', { code })}>{code}</a>
						{/each}
					</span>
				</div>
				<span class="quantity">
					<span aria-hidden="true">×{item.quantity}</span>
					<span class="visually-hidden">
						{item.quantity}
						{item.quantity === 1 ? 'unidade' : 'unidades'}
					</span>
				</span>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.empty {
		padding: 16px 18px;
		border: 1.5px dashed var(--line);
		border-radius: var(--radius);
		color: var(--ink-soft);
	}

	ul {
		margin: 0;
		padding: 2px 16px;
		background: var(--white);
		box-shadow: var(--shadow-paper);
		list-style: none;
	}

	li {
		display: grid;
		grid-template-columns: 56px minmax(0, 1fr) auto;
		gap: 14px;
		align-items: center;
		padding: 12px 0;
	}

	li + li {
		border-top: 1.5px dashed var(--line);
	}

	strong {
		display: block;
		font-size: 0.9375rem;
		font-weight: 500;
		line-height: 1.35;
	}

	.orders {
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}

	.orders a {
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.03em;
	}

	.quantity {
		font-family: var(--font-display);
		font-size: 1.5rem;
		font-weight: 700;
		white-space: nowrap;
	}
</style>
