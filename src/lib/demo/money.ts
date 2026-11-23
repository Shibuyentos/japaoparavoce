// Contas da demonstração, em inteiros: ienes e centavos de real.

export type Rate = { maxWeightGrams: number; priceJpy: number };

export function brlCents(jpy: number, brlCentsPerHundredJpy: number): number {
	return Math.round((jpy * brlCentsPerHundredJpy) / 100);
}

// Menor faixa da tabela EMS que comporta o peso. As faixas chegam da mais leve para a mais pesada.
export function emsRate(rates: Rate[], grams: number): Rate | null {
	return rates.find((rate) => rate.maxWeightGrams >= grams) ?? null;
}

// Imposto de importação de 60% mais ICMS calculado "por dentro", sobre produtos, frete e seguro.
function importTaxFactor(icms: number): number {
	return (0.6 + icms) / (1 - icms);
}

// Faixa do imposto na chegada: o piso usa ICMS de 17%, e o teto, ICMS de 20% sobre uma base maior.
export function importTaxRangeCents(
	lowBaseJpy: number,
	highBaseJpy: number,
	brlCentsPerHundredJpy: number
): { low: number; high: number } {
	return {
		low: Math.round(brlCents(lowBaseJpy, brlCentsPerHundredJpy) * importTaxFactor(0.17)),
		high: Math.round(brlCents(highBaseJpy, brlCentsPerHundredJpy) * importTaxFactor(0.2))
	};
}

// Devolução em reais na mesma proporção da cobrança, arredondada para baixo.
export function refundCents(refundJpy: number, chargeJpy: number, chargeCents: number): number {
	return chargeJpy > 0 ? Math.floor((refundJpy * chargeCents) / chargeJpy) : 0;
}

// Teto que a irmã vê na prateleira: o preço orçado mais a tolerância, arredondado para baixo.
export function ceilingJpy(quotedJpy: number, tolerance: number): number {
	return Math.floor(quotedJpy * (1 + tolerance));
}

// Seguro do EMS: a cobertura básica vai até ¥20.000; acima disso, ¥50 a cada ¥20.000 (tarifa atual).
export function insuranceJpy(declaredJpy: number, baseCoverageJpy: number): number {
	if (declaredJpy <= baseCoverageJpy) return 0;
	return Math.ceil((declaredJpy - baseCoverageJpy) / 20000) * 50;
}
