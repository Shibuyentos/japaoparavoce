import adapterNode from '@sveltejs/adapter-node';
import adapterStatic from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// `VITE_STATIC_DEMO=1` gera uma versão estática só com as páginas públicas da loja, para
// publicar no GitHub Pages. `BASE_PATH` é a pasta onde o site fica (ex.: `/japaoparavoce`).
const staticDemo = process.env.VITE_STATIC_DEMO === '1';
const basePath = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

export default defineConfig({
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: staticDemo
				? // Carrinho, conta e painel dependem do servidor e ficam fora da versão estática.
					// O 404.html faz o GitHub Pages abrir a página de erro da loja nesses endereços.
					adapterStatic({ fallback: '404.html', strict: false })
				: adapterNode(),
			// Caminhos absolutos: os relativos quebram as imagens depois de navegar entre páginas.
			paths: staticDemo ? { base: basePath, relative: false } : {}
		})
	]
});
