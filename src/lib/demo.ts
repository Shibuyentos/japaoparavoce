// Ligado no build da versão estática (GitHub Pages), que não tem servidor: lá só as páginas
// públicas funcionam, e carrinho, conta e painel mostram um aviso.
export const STATIC_DEMO = import.meta.env.VITE_STATIC_DEMO === '1';
