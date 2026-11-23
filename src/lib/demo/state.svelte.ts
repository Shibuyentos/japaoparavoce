import { DEMO_BOX_WEIGHT_GRAMS, DEMO_LINES, STAGES, type BoxSizeKey } from './scenario.ts';

export type LineResult =
	{ kind: 'bought'; paidDeltaJpy: number } | { kind: 'unavailable' } | { kind: 'searching' };

export type Message = { from: 'cliente' | 'loja'; text: string; at: number };

export type DecisionAnswer = { choice: string; note: string };

export type DemoState = {
	stage: number;
	paymentStep: 1 | 2;
	missingRule: 'rest' | 'all';
	payMethod: 'pix' | 'card';
	results: Record<string, LineResult>;
	onlineStarted: boolean;
	onlineRegistered: boolean;
	visitClosed: boolean;
	receivedOnline: boolean;
	checkedInStore: boolean;
	photosOk: boolean;
	boxSize: BoxSizeKey;
	boxWeightGrams: number;
	labelRegistered: boolean;
	deliveredConfirmed: boolean;
	messages: Message[];
};

const STATE_KEY = 'jpv-demo-pedido-v1';
const DECISIONS_KEY = 'jpv-demo-decisoes-v1';

function initialMessages(now: number): Message[] {
	return [
		{
			from: 'cliente',
			text: 'Oi! O Melano CC é o Premium mesmo, né? É esse que eu queria.',
			at: now - 3 * 3600000
		},
		{
			from: 'loja',
			text: 'É o Premium, sim! Confiro o preço na hora do orçamento e te aviso se mudar.',
			at: now - 2 * 3600000
		}
	];
}

function initialState(): DemoState {
	return {
		stage: 0,
		paymentStep: 1,
		missingRule: 'rest',
		payMethod: 'pix',
		results: {},
		onlineStarted: false,
		onlineRegistered: false,
		visitClosed: false,
		receivedOnline: false,
		checkedInStore: false,
		photosOk: false,
		boxSize: 'M',
		boxWeightGrams: DEMO_BOX_WEIGHT_GRAMS,
		labelRegistered: false,
		deliveredConfirmed: false,
		messages: initialMessages(Date.now())
	};
}

// O armazenamento do navegador pode faltar (aba anônima, bloqueio): a demonstração segue na memória.
function read<T>(key: string): T | null {
	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : null;
	} catch {
		return null;
	}
}

function write(key: string, value: string): void {
	try {
		localStorage.setItem(key, value);
	} catch {
		// Sem armazenamento, nada a fazer.
	}
}

class DemoStore {
	state = $state<DemoState>(initialState());
	decisions = $state<Record<string, DecisionAnswer>>({});
	private loaded = false;

	load(): void {
		if (this.loaded) return;
		this.loaded = true;
		const saved = read<Partial<DemoState>>(STATE_KEY);
		if (saved && typeof saved.stage === 'number') this.state = { ...initialState(), ...saved };
		this.decisions = read<Record<string, DecisionAnswer>>(DECISIONS_KEY) ?? {};
	}

	// Lê o estado inteiro: chamado dentro de um $effect, grava a cada mudança.
	persist(): void {
		write(STATE_KEY, JSON.stringify(this.state));
		write(DECISIONS_KEY, JSON.stringify(this.decisions));
	}

	get stage(): number {
		return this.state.stage;
	}

	get stageKey(): string {
		return STAGES[this.state.stage].key;
	}

	get isLast(): boolean {
		return this.state.stage === STAGES.length - 1;
	}

	// Todas as linhas já têm resultado de compra: comprada ou em falta.
	get purchasesDone(): boolean {
		return DEMO_LINES.every((line) => {
			const result = this.state.results[line.slug];
			return result !== undefined && result.kind !== 'searching';
		});
	}

	get purchaseStarted(): boolean {
		return (
			this.state.onlineStarted ||
			Object.values(this.state.results).some((result) => result.kind === 'bought')
		);
	}

	private moveTo(key: string): void {
		this.state.stage = STAGES.findIndex((stage) => stage.key === key);
	}

	submitOrder(): void {
		this.moveTo('orcamento');
	}

	sendQuote(): void {
		this.state.paymentStep = 1;
		this.moveTo('pagamento');
	}

	payFirst(): void {
		this.moveTo('compra');
	}

	setResult(slug: string, result: LineResult): void {
		this.state.results[slug] = result;
	}

	clearResult(slug: string): void {
		delete this.state.results[slug];
	}

	startOnlinePurchase(): void {
		this.state.onlineStarted = true;
	}

	registerOnlinePurchase(): void {
		this.state.onlineStarted = true;
		this.state.onlineRegistered = true;
		for (const line of DEMO_LINES) {
			if (line.store === 'amazon' && !this.state.results[line.slug]) {
				this.state.results[line.slug] =
					line.outcome.kind === 'bought'
						? { kind: 'bought', paidDeltaJpy: line.outcome.paidDeltaJpy }
						: { kind: 'unavailable' };
			}
		}
	}

	closeVisit(): void {
		this.state.visitClosed = true;
	}

	// O que a demonstração faz quando avança sozinha: o roteiro de cada linha.
	finishPurchases(): void {
		for (const line of DEMO_LINES) {
			const current = this.state.results[line.slug];
			if (!current || current.kind === 'searching') {
				this.state.results[line.slug] =
					line.outcome.kind === 'bought'
						? { kind: 'bought', paidDeltaJpy: line.outcome.paidDeltaJpy }
						: { kind: 'unavailable' };
			}
		}
		this.state.onlineStarted = true;
		this.state.onlineRegistered = true;
		this.state.visitClosed = true;
	}

	goToArrival(): void {
		this.moveTo('conferencia');
	}

	receiveOnline(): void {
		this.state.receivedOnline = true;
	}

	checkInStore(): void {
		this.state.checkedInStore = true;
	}

	approvePhotos(): void {
		this.state.photosOk = true;
	}

	goToBox(): void {
		this.state.receivedOnline = true;
		this.state.checkedInStore = true;
		this.moveTo('caixa');
	}

	closeBox(): void {
		this.moveTo('frete');
	}

	paySecond(): void {
		this.moveTo('postagem');
	}

	registerLabel(): void {
		this.state.labelRegistered = true;
	}

	post(): void {
		this.state.labelRegistered = true;
		this.moveTo('transito');
	}

	deliver(): void {
		this.moveTo('entregue');
	}

	confirmReceived(): void {
		this.state.deliveredConfirmed = true;
	}

	// Faz a ação de quem é a vez, como se a outra pessoa tivesse agido.
	advance(): void {
		switch (this.stageKey) {
			case 'carrinho':
				return this.submitOrder();
			case 'orcamento':
				return this.sendQuote();
			case 'pagamento':
				return this.payFirst();
			case 'compra':
				this.finishPurchases();
				return this.goToArrival();
			case 'conferencia':
				this.approvePhotos();
				return this.goToBox();
			case 'caixa':
				return this.closeBox();
			case 'frete':
				return this.paySecond();
			case 'postagem':
				return this.post();
			case 'transito':
				return this.deliver();
			case 'entregue':
				return this.confirmReceived();
		}
	}

	// Voltar refaz o caminho padrão até a etapa anterior, mantendo a conversa.
	back(): void {
		const target = Math.max(0, this.state.stage - 1);
		const messages = this.state.messages;
		this.state = initialState();
		this.state.messages = messages;
		while (this.state.stage < target) this.advance();
	}

	restart(): void {
		this.state = initialState();
	}

	sendMessage(from: Message['from'], text: string): void {
		const trimmed = text.trim();
		if (trimmed) this.state.messages.push({ from, text: trimmed.slice(0, 2000), at: Date.now() });
	}

	answer(key: string, answer: DecisionAnswer): void {
		this.decisions[key] = answer;
	}
}

// Só existe no navegador: as páginas da demonstração não renderizam no servidor.
export const demo = new DemoStore();
