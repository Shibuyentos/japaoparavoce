import { STATIC_DEMO } from '#lib/demo.ts';
import { listCategories, listProducts, listProductSearchTexts } from '#lib/server/catalog.ts';
import type { PageServerLoad } from './$types';

const MAX_SEARCH_LENGTH = 80;

// Na versão estática a página é gerada no build, com todos os produtos, e o filtro roda no navegador.
export const prerender = STATIC_DEMO;

export const load: PageServerLoad = async ({ url }) => {
	const categories = await listCategories();

	if (STATIC_DEMO) {
		const [products, searchTexts] = await Promise.all([listProducts({}), listProductSearchTexts()]);
		return { categories, activeCategory: null, search: '', products, searchTexts };
	}

	// Categoria desconhecida (link antigo, slug digitado errado) mostra a vitrine inteira.
	const requestedCategory = url.searchParams.get('categoria');
	const activeCategory =
		categories.find((category) => category.slug === requestedCategory)?.slug ?? null;

	// O texto volta como foi digitado (sem trim) para o campo de busca não mudar enquanto a pessoa digita.
	const search = (url.searchParams.get('busca') ?? '').slice(0, MAX_SEARCH_LENGTH);

	const products = await listProducts({ categorySlug: activeCategory ?? undefined, search });

	return { categories, activeCategory, search, products, searchTexts: null };
};
