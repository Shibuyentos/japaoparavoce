import {
	brlCents,
	ceilingJpy,
	emsRate,
	importTaxRangeCents,
	insuranceJpy,
	refundCents,
	type Rate
} from './money.ts';
import {
	BASE_INSURANCE_JPY,
	BOX_SIZES,
	DEMO_LINES,
	PRICE_TOLERANCE,
	type DemoLineSpec
} from './scenario.ts';
import type { DemoState, LineResult } from './state.svelte.ts';

export type DemoProduct = {
	slug: string;
	name: string;
	image: string | null;
	priceJpy: number;
	priceType: 'store' | 'reference';
	weightGrams: number;
};

// O que a página da demonstração recebe do servidor: produtos reais da vitrine e a tabela atual.
export type DemoData = {
	products: DemoProduct[];
	domesticShippingJpy: number;
	serviceFeeJpy: number;
	brlCentsPerHundredJpy: number;
	rates: Rate[];
};

// Uma linha da nota: nome, detalhe opcional e valor já formatado.
export type NotaRow = {
	label: string;
	detail?: string;
	value: string;
	tone?: 'changed' | 'refund' | 'soft';
};

export type DemoLine = DemoLineSpec & {
	name: string;
	image: string | null;
	priceType: 'store' | 'reference';
	estimateJpy: number;
	quotedJpy: number;
	ceilingJpy: number;
	bandWeightGrams: number;
	result: LineResult | null;
	paidJpy: number | null;
	refundJpy: number;
};

function sum<T>(items: T[], value: (item: T) => number): number {
	return items.reduce((total, item) => total + value(item), 0);
}

export function buildOrder(data: DemoData, state: DemoState) {
	const rate = data.brlCentsPerHundredJpy;

	const lines: DemoLine[] = DEMO_LINES.flatMap((spec) => {
		const product = data.products.find((candidate) => candidate.slug === spec.slug);
		if (!product) return [];
		const quotedJpy = product.priceJpy + spec.quotedDeltaJpy;
		const result = state.results[spec.slug] ?? null;
		const paidJpy = result?.kind === 'bought' ? quotedJpy + result.paidDeltaJpy : null;
		const refundJpy =
			result?.kind === 'unavailable'
				? quotedJpy
				: paidJpy !== null
					? Math.max(0, quotedJpy - paidJpy)
					: 0;

		return [
			{
				...spec,
				name: product.name,
				image: product.image,
				priceType: product.priceType,
				estimateJpy: product.priceJpy,
				quotedJpy,
				ceilingJpy: ceilingJpy(quotedJpy, PRICE_TOLERANCE),
				bandWeightGrams: product.weightGrams,
				result,
				paidJpy,
				refundJpy
			}
		];
	});

	const feesJpy = data.domesticShippingJpy + data.serviceFeeJpy;

	// Estimativa do carrinho: pesos medidos dos produtos mais a caixa que comporta o pedido.
	const productsWeightGrams = sum(lines, (line) => line.measuredWeightGrams);
	const estimateBox =
		BOX_SIZES.find((size) => size.maxGrams >= productsWeightGrams) ??
		BOX_SIZES[BOX_SIZES.length - 1];
	const estimatedWeightGrams = productsWeightGrams + estimateBox.tareGrams;
	const estimatedEms = emsRate(data.rates, estimatedWeightGrams);

	const estimateProductsJpy = sum(lines, (line) => line.estimateJpy);
	const quotedProductsJpy = sum(lines, (line) => line.quotedJpy);

	const firstChargeJpy = quotedProductsJpy + feesJpy;
	const firstChargeCents = brlCents(firstChargeJpy, rate);

	// Acerto da compra: sai quando todas as linhas têm resultado.
	const settled = lines.every((line) => line.result !== null && line.result.kind !== 'searching');
	const settlementJpy = settled ? sum(lines, (line) => line.refundJpy) : 0;
	const settlementCents = refundCents(settlementJpy, firstChargeJpy, firstChargeCents);

	// A caixa leva só o que foi comprado. O valor declarado é o que a cliente pagou de fato.
	const shipped = lines.filter((line) => line.result?.kind === 'bought');
	const declaredJpy = sum(shipped, (line) =>
		Math.min(line.quotedJpy, line.paidJpy ?? line.quotedJpy)
	);
	const boxRate = emsRate(data.rates, state.boxWeightGrams);
	const boxInsuranceJpy = insuranceJpy(declaredJpy, BASE_INSURANCE_JPY);
	const secondChargeJpy = (boxRate?.priceJpy ?? 0) + boxInsuranceJpy;
	const secondChargeCents = brlCents(secondChargeJpy, rate);

	// Imposto na chegada: antes da caixa, pela estimativa; depois, pelo frete exato.
	const estimateTax = importTaxRangeCents(
		quotedProductsJpy + (estimatedEms?.priceJpy ?? 0),
		quotedProductsJpy + (estimatedEms?.priceJpy ?? 0) + feesJpy,
		rate
	);
	const boxTax = importTaxRangeCents(
		declaredJpy + secondChargeJpy,
		declaredJpy + secondChargeJpy + feesJpy,
		rate
	);

	const estimatedSecondJpy = estimatedEms?.priceJpy ?? 0;
	const doorLowCents = brlCents(firstChargeJpy + estimatedSecondJpy, rate) + estimateTax.low;
	const doorHighCents = brlCents(firstChargeJpy + estimatedSecondJpy, rate) + estimateTax.high;

	return {
		rate,
		lines,
		feesJpy,
		estimatedWeightGrams,
		estimateBox,
		estimatedEms,
		estimateProductsJpy,
		quotedProductsJpy,
		firstChargeJpy,
		firstChargeCents,
		settled,
		settlementJpy,
		settlementCents,
		shipped,
		declaredJpy,
		boxRate,
		boxInsuranceJpy,
		secondChargeJpy,
		secondChargeCents,
		estimateTax,
		boxTax,
		doorLowCents,
		doorHighCents
	};
}

export type DemoOrder = ReturnType<typeof buildOrder>;
