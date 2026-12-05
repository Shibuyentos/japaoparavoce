import { STATIC_DEMO } from '#lib/demo.ts';
import { getStoreFees } from '#lib/server/catalog.ts';
import { listShippingTable } from '#lib/server/shipping.ts';
import type { PageServerLoad } from './$types';

// Na versão estática a página é gerada no build.
export const prerender = STATIC_DEMO;

export const load: PageServerLoad = async () => {
	const [fees, shippingTable] = await Promise.all([getStoreFees(), listShippingTable()]);

	return { fees, shippingTable };
};
