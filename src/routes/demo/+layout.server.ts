import { error } from '@sveltejs/kit';
import type { DemoData } from '#lib/demo/order.ts';
import { DEMO_LINES } from '#lib/demo/scenario.ts';
import { findProductBySlug, getStoreSettings } from '#lib/server/catalog.ts';
import { listShippingTable } from '#lib/server/shipping.ts';
import type { LayoutServerLoad } from './$types';

// A demonstração usa produtos e valores reais da vitrine; só o pedido e as pessoas são de exemplo.
export const load: LayoutServerLoad = async () => {
	const [settings, shippingTable, ...found] = await Promise.all([
		getStoreSettings(),
		listShippingTable(),
		...DEMO_LINES.map((line) => findProductBySlug(line.slug))
	]);

	const products = found.filter((product) => product !== undefined);
	const brazil = shippingTable.find((region) => region.code === 'br');
	if (products.length === 0 || !brazil) {
		error(500, 'Os produtos de exemplo da demonstração não estão no catálogo.');
	}

	const demo: DemoData = {
		products: products.map((product) => ({
			slug: product.slug,
			name: product.name,
			image: product.image,
			priceJpy: product.priceJpy,
			priceType: product.priceType,
			weightGrams: product.weightGrams
		})),
		domesticShippingJpy: settings.domesticShippingJpy,
		serviceFeeJpy: settings.serviceFeeJpy,
		brlCentsPerHundredJpy: settings.brlCentsPerHundredJpy,
		rates: brazil.rates
	};

	return { demo };
};
