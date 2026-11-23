// Roteiro da demonstração: um pedido de exemplo que passa por todas as etapas do fluxo novo.
// Nada daqui é real: cliente, endereço, pagamentos, pesos e números de pedido são inventados.

export type StoreKey = 'donki' | 'amazon';

export type Actor = 'cliente' | 'loja' | 'correio';

export type LineOutcome = { kind: 'bought'; paidDeltaJpy: number } | { kind: 'unavailable' };

export type DemoLineSpec = {
	slug: string;
	store: StoreKey;
	// Peso medido do produto (exemplo). Sem ele, a estimativa usaria a faixa do catálogo.
	measuredWeightGrams: number;
	customsNameEn: string;
	hsCode: string;
	// Diferença entre o preço da vitrine e o preço conferido no orçamento.
	quotedDeltaJpy: number;
	// O que acontece na compra quando a demonstração avança sozinha.
	outcome: LineOutcome;
	// Motivo para a irmã olhar a linha com atenção na hora de orçar.
	risk?: string;
};

export const DEMO_LINES: DemoLineSpec[] = [
	{
		slug: 'senka-perfect-whip-white-clay',
		store: 'donki',
		measuredWeightGrams: 140,
		customsNameEn: 'Facial cleansing foam',
		hsCode: '340130',
		quotedDeltaJpy: 0,
		outcome: { kind: 'bought', paidDeltaJpy: 0 }
	},
	{
		slug: 'meishoku-bigansui-locao-90ml',
		store: 'amazon',
		measuredWeightGrams: 160,
		customsNameEn: 'Skin care lotion',
		hsCode: '330499',
		quotedDeltaJpy: 0,
		outcome: { kind: 'bought', paidDeltaJpy: 0 },
		risk: 'Preço de referência: conferir na loja online'
	},
	{
		slug: 'melano-cc-serum-premium-anti-manchas-20ml',
		store: 'amazon',
		measuredWeightGrams: 60,
		customsNameEn: 'Skin care serum',
		hsCode: '330499',
		quotedDeltaJpy: 52,
		outcome: { kind: 'unavailable' },
		risk: 'Preço de referência: conferir na loja online'
	},
	{
		slug: 'shiseido-aqualabel-gel-creme-all-in-one',
		store: 'donki',
		measuredWeightGrams: 150,
		customsNameEn: 'Skin care gel cream',
		hsCode: '330499',
		quotedDeltaJpy: 0,
		outcome: { kind: 'bought', paidDeltaJpy: 0 }
	},
	{
		slug: 'by365-protetor-em-creme-sem-cor-fps50',
		store: 'donki',
		measuredWeightGrams: 70,
		customsNameEn: 'Sunscreen cream',
		hsCode: '330499',
		quotedDeltaJpy: 0,
		outcome: { kind: 'bought', paidDeltaJpy: 0 },
		risk: 'Protetor solar: conferir se tem álcool (acima de 24% não vai pelo correio)'
	},
	{
		slug: 'biore-gel-removedor-de-maquiagem-170g',
		store: 'donki',
		measuredWeightGrams: 200,
		customsNameEn: 'Makeup remover gel',
		hsCode: '330499',
		quotedDeltaJpy: 0,
		outcome: { kind: 'bought', paidDeltaJpy: -24 }
	},
	{
		slug: 'hada-labo-gokujyun-premium-locao-170ml',
		store: 'amazon',
		measuredWeightGrams: 240,
		customsNameEn: 'Skin care lotion',
		hsCode: '330499',
		quotedDeltaJpy: 0,
		outcome: { kind: 'bought', paidDeltaJpy: 0 },
		risk: 'Preço de referência: conferir na loja online'
	}
];

export const STORES: Record<StoreKey, { name: string; kind: string }> = {
	donki: { name: 'Don Quijote', kind: 'loja física' },
	amazon: { name: 'Amazon JP', kind: 'loja online' }
};

export const CUSTOMER = {
	name: 'Ana Souza',
	firstName: 'Ana',
	email: 'ana.souza@exemplo.com',
	cpf: '529.982.247-25',
	street: 'Rua das Acácias, 123, apto 45',
	district: 'Vila Mariana',
	city: 'São Paulo',
	state: 'SP',
	postalCode: '04101-000',
	timeZone: 'America/Sao_Paulo'
};

export const ORDER_CODE = 'K7Q2M9TR';
export const ONLINE_ORDER_NUMBER = '503-8402113-4321';
export const TRACKING_NUMBER = 'EB123456785JP';

// Até quanto de aumento a loja absorve sem perguntar (decisão provisória da irmã).
export const PRICE_TOLERANCE = 0.05;

// Cobertura do EMS sem seguro extra.
export const BASE_INSURANCE_JPY = 20000;

export type BoxSizeKey = 'P' | 'M' | 'G';

export const BOX_SIZES: { key: BoxSizeKey; tareGrams: number; maxGrams: number }[] = [
	{ key: 'P', tareGrams: 180, maxGrams: 1000 },
	{ key: 'M', tareGrams: 280, maxGrams: 3000 },
	{ key: 'G', tareGrams: 420, maxGrams: 8000 }
];

export const DEMO_BOX_WEIGHT_GRAMS = 1320;

export const STAGES: { key: string; title: string; actor: Actor }[] = [
	{ key: 'carrinho', title: 'Montar o pedido', actor: 'cliente' },
	{ key: 'orcamento', title: 'Conferir preços e orçar', actor: 'loja' },
	{ key: 'pagamento', title: 'Aprovar e pagar o 1º valor', actor: 'cliente' },
	{ key: 'compra', title: 'Comprar nas lojas', actor: 'loja' },
	{ key: 'conferencia', title: 'Receber e conferir com foto', actor: 'loja' },
	{ key: 'caixa', title: 'Fechar e pesar a caixa', actor: 'loja' },
	{ key: 'frete', title: 'Pagar o frete exato', actor: 'cliente' },
	{ key: 'postagem', title: 'Fazer a etiqueta e postar', actor: 'loja' },
	{ key: 'transito', title: 'Caixa a caminho', actor: 'correio' },
	{ key: 'entregue', title: 'Caixa entregue', actor: 'cliente' }
];

export const ACTOR_LABELS: Record<Actor, string> = {
	cliente: 'da cliente',
	loja: 'da loja',
	correio: 'do correio'
};

export function stageIndex(key: string): number {
	return STAGES.findIndex((stage) => stage.key === key);
}

// Pedidos de outras clientes, só para a fila do painel não ficar vazia.
export const OTHER_ORDERS_TO_QUOTE = [
	{ code: 'M4P9XK2D', customer: 'Júlia M.', items: 3, note: 'Só preços de etiqueta' },
	{ code: 'R8T3HQ6W', customer: 'Camila R.', items: 1, note: 'Pedido por link (Rakuten)' }
];

export type DecisionOption = { value: string; label: string };

export type Decision = {
	key: string;
	question: string;
	context: string;
	options: DecisionOption[];
	recommended: string;
};

// O que só a irmã pode confirmar. Cada pergunta já vem com a resposta usada na demonstração.
export const DECISIONS: Decision[] = [
	{
		key: 'duas-cobrancas',
		question: 'Cobrar em duas etapas está certo?',
		context:
			'Primeiro produtos, frete interno e taxa, depois do orçamento. Depois o frete exato, com a caixa já pesada.',
		options: [
			{ value: 'sim', label: 'Sim, é assim que eu cobro' },
			{ value: 'uma-vez', label: 'Prefiro cobrar tudo de uma vez' },
			{ value: 'conversar', label: 'Quero conversar sobre isso' }
		],
		recommended: 'sim'
	},
	{
		key: 'tolerancia',
		question: 'Se o preço subir na loja, até quanto você paga a diferença sem perguntar?',
		context:
			'Acima disso, o item não é comprado e o valor volta para a cliente. Ela nunca paga mais depois do 1º pagamento.',
		options: [
			{ value: '0', label: 'Nada: se subiu, não compro' },
			{ value: '5', label: 'Até 5%' },
			{ value: '10', label: 'Até 10%' },
			{ value: 'na-hora', label: 'Decido na hora, caso a caso' }
		],
		recommended: '5'
	},
	{
		key: 'falta',
		question: 'Quando faltar um item, o que vem marcado para a cliente?',
		context: 'Ela pode trocar a escolha na hora de pagar.',
		options: [
			{ value: 'resto', label: 'Compro o resto e devolvo o que faltou' },
			{ value: 'tudo-ou-nada', label: 'Ofereço também a opção "tudo ou nada"' }
		],
		recommended: 'resto'
	},
	{
		key: 'substitutos',
		question: 'Você quer oferecer substituto quando faltar?',
		context:
			'Só o mesmo produto em outra versão, pelo mesmo preço ou menos, se a cliente aceitar antes.',
		options: [
			{ value: 'nao', label: 'Não' },
			{ value: 'sim', label: 'Sim' }
		],
		recommended: 'nao'
	},
	{
		key: 'repasse',
		question: 'Você compra logo depois do pagamento ou espera o dinheiro cair na sua conta?',
		context: 'Esperar aumenta o prazo mostrado à cliente em 1 a 4 dias úteis.',
		options: [
			{ value: 'logo', label: 'Compro logo' },
			{ value: 'espero', label: 'Espero o dinheiro cair' }
		],
		recommended: 'logo'
	},
	{
		key: 'prazos',
		question: 'Que prazos você consegue cumprir?',
		context: 'O site só mostra o que você confirmar, no fuso de cada cliente.',
		options: [
			{
				value: 'sugeridos',
				label: 'Resposta em 1 dia útil, orçamento em 24 h e postagem em 1 a 2 dias úteis'
			},
			{ value: 'mais-tempo', label: 'Preciso de mais tempo' }
		],
		recommended: 'sugeridos'
	},
	{
		key: 'fotos',
		question: 'Quanto tempo a cliente tem para conferir as fotos do que chegou?',
		context: 'Se ela não responder, vale como conferido.',
		options: [
			{ value: '24h', label: '24 horas a cada chegada' },
			{ value: '48h', label: '48 horas, uma vez só, antes de fechar a caixa' },
			{ value: 'sem', label: 'Sem prazo: só mando as fotos' }
		],
		recommended: '24h'
	},
	{
		key: 'validade-frete',
		question: 'Quanto tempo a cliente tem para pagar o frete depois que a caixa é pesada?',
		context: 'Passado o prazo, a caixa fica parada e vale a regra de guardar ou cancelar.',
		options: [
			{ value: '7', label: '7 dias' },
			{ value: '3', label: '3 dias' },
			{ value: '14', label: '14 dias' }
		],
		recommended: '7'
	},
	{
		key: 'pagamento',
		question: 'Como suas clientes pagam hoje?',
		context: 'Ajuda a escolher a empresa que vai processar os pagamentos no site.',
		options: [
			{ value: 'pix', label: 'Quase tudo por Pix' },
			{ value: 'pix-cartao', label: 'Pix e cartão' },
			{ value: 'outro', label: 'De outro jeito' }
		],
		recommended: 'pix'
	},
	{
		key: 'restritos',
		question: 'Protetor solar com álcool, sprays e aparelhos com bateria: como você faz hoje?',
		context: 'O correio internacional proíbe parte desses itens.',
		options: [
			{ value: 'nao-envio', label: 'Não envio' },
			{ value: 'confiro', label: 'Confiro um por um' },
			{ value: 'conversar', label: 'Quero conversar sobre isso' }
		],
		recommended: 'confiro'
	},
	{
		key: 'redirecionamento',
		question: 'O serviço de redirecionamento continua?',
		context:
			'A lei japonesa contra lavagem de dinheiro pode exigir verificar a identidade de quem usa o seu endereço. Ele fica fora do site até um especialista confirmar.',
		options: [
			{ value: 'depois', label: 'Continua, depois do parecer' },
			{ value: 'parar', label: 'Prefiro parar esse serviço' },
			{ value: 'conversar', label: 'Quero conversar sobre isso' }
		],
		recommended: 'depois'
	},
	{
		key: 'pausa',
		question: 'Quando você não puder atender, quer um "modo pausa"?',
		context: 'Ele avisa as clientes e estende os prazos dos pedidos abertos.',
		options: [
			{ value: 'sim', label: 'Sim' },
			{ value: 'nao', label: 'Não' }
		],
		recommended: 'sim'
	}
];
