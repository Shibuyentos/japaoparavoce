import { STATIC_DEMO } from '#lib/demo.ts';
import {
	getStoreFees,
	listCategories,
	listHighlightedProducts,
	listKits
} from '#lib/server/catalog.ts';
import { listShippingTable } from '#lib/server/shipping.ts';
import type { PageServerLoad } from './$types';

// Na versão estática a página é gerada no build.
export const prerender = STATIC_DEMO;

export const load: PageServerLoad = async () => {
	const [categories, highlightedProducts, kits, fees, shippingTable] = await Promise.all([
		listCategories(),
		listHighlightedProducts(8),
		listKits(),
		getStoreFees(),
		listShippingTable()
	]);

	return { categories, highlightedProducts, kits, fees, mainRegion: shippingTable[0] };
};
