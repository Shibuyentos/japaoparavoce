<script lang="ts">
	import { resolve } from '$app/paths';
	import Conversation from '#lib/components/demo/Conversation.svelte';
	import CopyField from '#lib/components/demo/CopyField.svelte';
	import CustomerHeader from '#lib/components/demo/CustomerHeader.svelte';
	import Illustration from '#lib/components/demo/Illustration.svelte';
	import NextStep from '#lib/components/demo/NextStep.svelte';
	import Nota from '#lib/components/demo/Nota.svelte';
	import Timeline, { type TimelineStep } from '#lib/components/demo/Timeline.svelte';
	import ProductThumb from '#lib/components/ProductThumb.svelte';
	import { STORE_NAME } from '#lib/config.ts';
	import { customerDay, customerTime, hoursFromNow } from '#lib/demo/dates.ts';
	import { brlCents } from '#lib/demo/money.ts';
	import { buildOrder, type DemoLine, type NotaRow } from '#lib/demo/order.ts';
	import {
		CUSTOMER,
		ORDER_CODE,
		PRICE_TOLERANCE,
		STORES,
		TRACKING_NUMBER,
		stageIndex
	} from '#lib/demo/scenario.ts';
	import { demo } from '#lib/demo/state.svelte.ts';
	import { countLabel, formatBrl, formatJpy, formatWeight } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const order = $derived(buildOrder(data.demo, demo.state));
	const stage = $derived(demo.stageKey);
	const reached = (key: string) => demo.stage >= stageIndex(key);

	// Telas de pagamento simulado e avisos que só existem nesta visita à página.
	let pixFor = $state<'first' | 'second' | null>(null);
	let note = $state<string | null>(null);

	const brl = (jpy: number) => formatBrl(brlCents(jpy, order.rate));
	const tolerancePercent = PRICE_TOLERANCE * 100;

	const addressLine = `${CUSTOMER.street}, ${CUSTOMER.district}, ${CUSTOMER.city}/${CUSTOMER.state}, ${CUSTOMER.postalCode}`;
	const asciiLabel = `${CUSTOMER.name}\nRua das Acacias, 123, apto 45\nVila Mariana, Sao Paulo - SP\n04101-000, BRAZIL`;

	function lineStatus(line: DemoLine): { text: string; tone: 'wait' | 'ok' | 'refund' } {
		const result = line.result;
		if (!result) return { text: 'Na fila de compra', tone: 'wait' };
		if (result.kind === 'searching') {
			return {
				text: `Procurando em outra loja até ${customerDay(hoursFromNow(48))}`,
				tone: 'wait'
			};
		}
		if (result.kind === 'unavailable') {
			return { text: `Esgotado: ${formatJpy(line.quotedJpy)} voltam para você`, tone: 'refund' };
		}
		const cheaper = line.paidJpy !== null && line.paidJpy < line.quotedJpy;
		const where =
			line.store === 'amazon'
				? `Pedido na ${STORES.amazon.name}, chega à casa da loja por volta de ${customerDay(hoursFromNow(48))}`
				: `Comprado na ${STORES.donki.name}`;
		return {
			text: cheaper
				? `${where}. Saiu ${formatJpy(line.quotedJpy - (line.paidJpy ?? 0))} mais barato`
				: where,
			tone: 'ok'
		};
	}

	const firstRows = $derived<NotaRow[]>([
		...order.lines.map((line) => ({
			label: line.name,
			detail:
				reached('pagamento') && line.quotedJpy !== line.estimateJpy
					? `Era ${formatJpy(line.estimateJpy)} na vitrine: o preço mudou na loja`
					: line.priceType === 'reference'
						? 'Preço de referência de loja online'
						: undefined,
			value: formatJpy(reached('pagamento') ? line.quotedJpy : line.estimateJpy),
			tone:
				reached('pagamento') && line.quotedJpy !== line.estimateJpy
					? ('changed' as const)
					: undefined
		})),
		{ label: 'Frete interno no Japão', value: formatJpy(data.demo.domesticShippingJpy) },
		{ label: 'Taxa de serviço', value: formatJpy(data.demo.serviceFeeJpy) }
	]);

	const firstTotal = $derived(
		reached('pagamento') ? order.firstChargeJpy : order.estimateProductsJpy + order.feesJpy
	);

	const refundRows = $derived<NotaRow[]>(
		order.lines
			.filter((line) => line.refundJpy > 0)
			.map((line) => ({
				label: line.name,
				detail:
					line.result?.kind === 'unavailable'
						? 'Esgotado na loja'
						: `Saiu mais barato: pago ${formatJpy(line.paidJpy ?? 0)}`,
				value: formatJpy(line.refundJpy),
				tone: 'refund' as const
			}))
	);

	const secondRows = $derived<NotaRow[]>([
		{
			label: 'Frete internacional EMS',
			detail: order.boxRate
				? `Brasil, caixa de ${formatWeight(demo.state.boxWeightGrams)} (faixa até ${formatWeight(order.boxRate.maxWeightGrams)})`
				: undefined,
			value: formatJpy(order.boxRate?.priceJpy ?? 0)
		},
		{
			label: 'Seguro',
			detail:
				order.boxInsuranceJpy === 0
					? `Cobertura de ${formatJpy(20000)} já inclusa no EMS`
					: 'Pelo valor declarado da caixa',
			value: order.boxInsuranceJpy === 0 ? 'incluso' : formatJpy(order.boxInsuranceJpy),
			tone: order.boxInsuranceJpy === 0 ? ('soft' as const) : undefined
		}
	]);

	// Com todas as compras feitas, o passo "Compras concluídas" já conta como feito.
	const progress = $derived(demo.stage + (stage === 'compra' && order.settled ? 1 : 0));

	const itemsArrived = $derived(demo.state.receivedOnline && demo.state.checkedInStore);

	const timeline = $derived<TimelineStep[]>(
		[
			{ key: 'orcamento', title: 'Pedido enviado', text: 'A loja recebeu seu pedido.' },
			{ key: 'pagamento', title: 'Orçamento pronto', text: 'Preços e estoque conferidos.' },
			{ key: 'compra', title: '1º pagamento confirmado', text: 'Produtos, frete interno e taxa.' },
			{ key: 'conferencia', title: 'Compras concluídas', text: 'O que faltou foi devolvido.' },
			{ key: 'caixa', title: 'Itens conferidos', text: 'Fotos de tudo o que chegou.' },
			{ key: 'frete', title: 'Caixa pesada', text: 'Peso e fotos da balança.' },
			{ key: 'postagem', title: '2º pagamento confirmado', text: 'O frete exato da caixa.' },
			{ key: 'transito', title: 'Caixa postada', text: 'Com rastreio e seguro.' },
			{ key: 'entregue', title: 'Entregue', text: 'A caixa chegou até você.' }
		].map((step) => ({
			title: step.title,
			text: step.text,
			done:
				progress >= stageIndex(step.key) &&
				!(step.key === 'entregue' && !demo.state.deliveredConfirmed),
			current:
				progress + 1 === stageIndex(step.key) ||
				(step.key === 'entregue' && stage === 'entregue' && !demo.state.deliveredConfirmed)
		}))
	);

	function payFirst() {
		pixFor = null;
		demo.payFirst();
	}

	function paySecond() {
		pixFor = null;
		demo.paySecond();
	}
</script>

<svelte:head>
	<title>{reached('orcamento') ? `Pedido ${ORDER_CODE}` : 'Meu pedido'} · {STORE_NAME}</title>
</svelte:head>

<CustomerHeader />

<main id="conteudo" class="wrap wrap-wide page">
	<p class="crumb">
		{#if reached('orcamento')}
			Pedido <strong>{ORDER_CODE}</strong>, feito por {CUSTOMER.name}
		{:else}
			Meu pedido
		{/if}
	</p>

	<div class="layout">
		<div class="main">
			{#if stage === 'carrinho'}
				<NextStep
					owner="você"
					title="Confira seu pedido e peça o orçamento"
					deadline="Nada é cobrado agora. O orçamento sai até {customerTime(
						hoursFromNow(24)
					)}, no seu horário."
				>
					<button class="btn btn-primary" onclick={() => demo.submitOrder()}>Pedir orçamento</button
					>
				</NextStep>
			{:else if stage === 'orcamento'}
				<NextStep
					owner="a loja"
					title="Estou conferindo preços e estoque"
					deadline="Orçamento até {customerTime(hoursFromNow(20))}, no seu horário."
				>
					<p class="soft">
						Você recebe um e-mail quando o orçamento ficar pronto. Até lá, dá para desistir sem
						custo nenhum.
					</p>
				</NextStep>
			{:else if stage === 'pagamento' && demo.state.paymentStep === 1}
				<NextStep
					owner="você"
					title="Revise o orçamento"
					deadline="Válido até {customerTime(hoursFromNow(72))}. Passo 1 de 2."
				>
					<p class="soft">
						Um preço mudou desde a vitrine e está marcado na nota. Confira as regras abaixo antes de
						continuar.
					</p>
				</NextStep>

				<section class="block" aria-labelledby="se-mudar">
					<h2 id="se-mudar">Se algo mudar na loja</h2>
					<fieldset>
						<legend>Se faltar algum item</legend>
						<label class="choice">
							<input type="radio" name="falta" value="rest" bind:group={demo.state.missingRule} />
							Compre o resto e devolva o valor do que faltou
						</label>
						<label class="choice">
							<input type="radio" name="falta" value="all" bind:group={demo.state.missingRule} />
							Cancele tudo e devolva o valor inteiro se faltar algo
						</label>
					</fieldset>
					<ul class="rules">
						<li>
							Se o preço subir até {tolerancePercent}%, eu pago a diferença. Acima disso, não compro
							e o valor volta para você.
						</li>
						<li>Se o preço baixar, a diferença volta para você.</li>
						<li><strong>Você nunca paga mais pelos produtos depois deste pagamento.</strong></li>
					</ul>
				</section>

				<section class="block" aria-labelledby="quanto">
					<h2 id="quanto">Quanto você vai pagar</h2>
					<dl class="money">
						<div>
							<dt>Agora, o 1º pagamento</dt>
							<dd>
								{formatJpy(order.firstChargeJpy)} <span>≈ {formatBrl(order.firstChargeCents)}</span>
							</dd>
						</div>
						<div>
							<dt>Depois, o frete exato, com a caixa pesada</dt>
							<dd>
								até {formatJpy(order.estimatedEms?.priceJpy ?? 0)}
								<span>≈ {brl(order.estimatedEms?.priceJpy ?? 0)}</span>
							</dd>
						</div>
						<div>
							<dt>Na chegada, o imposto pago nos Correios</dt>
							<dd>{formatBrl(order.estimateTax.low)} a {formatBrl(order.estimateTax.high)}</dd>
						</div>
						<div class="door">
							<dt>Custo total estimado até a sua porta</dt>
							<dd>{formatBrl(order.doorLowCents)} a {formatBrl(order.doorHighCents)}</dd>
						</div>
					</dl>
					<p class="fine">
						Reais pela cotação de hoje, válida por 72 horas. Pix ou cartão internacional podem ter
						IOF. O imposto de importação no Brasil é de 60% mais ICMS sobre produtos e frete.
					</p>
				</section>

				<section class="block rules-box" aria-labelledby="regras">
					<h2 id="regras">Antes de aprovar</h2>
					<ul class="rules">
						<li>
							Depois que eu começar a comprar, o pedido não pode mais ser cancelado pelo botão.
						</li>
						<li>
							Se o imposto não for pago e a caixa voltar ao Japão, você escolhe: reenviar com novo
							frete ou receber de volta os produtos menos os custos.
						</li>
						<li>Perfumes, sprays, esmaltes e itens com muito álcool não vão pelo correio.</li>
					</ul>
					<button class="btn btn-primary" onclick={() => (demo.state.paymentStep = 2)}
						>Continuar</button
					>
				</section>
			{:else if stage === 'pagamento'}
				<NextStep
					owner="você"
					title="Entrega e pagamento"
					deadline="Passo 2 de 2. Orçamento válido até {customerTime(hoursFromNow(72))}."
				/>

				<section class="block" aria-labelledby="entrega">
					<h2 id="entrega">Para onde vai a caixa</h2>
					<p class="saved">Endereço salvo na sua conta. Confira os dados:</p>
					<dl class="facts">
						<div>
							<dt>Nome como no CPF</dt>
							<dd>{CUSTOMER.name}</dd>
						</div>
						<div>
							<dt>CPF</dt>
							<dd>•••.•••.{CUSTOMER.cpf.slice(8)}</dd>
						</div>
						<div>
							<dt>Endereço</dt>
							<dd>{addressLine}</dd>
						</div>
					</dl>
					<p class="why">
						O correio do Brasil exige o CPF e o nome igual ao da Receita. Ele vai na etiqueta da
						caixa e não aparece para mais ninguém.
					</p>
					<div class="label-preview">
						<span>Assim vai na etiqueta (sem acentos, como o correio pede)</span>
						<pre>{asciiLabel}</pre>
					</div>
				</section>

				<section class="block" aria-labelledby="pagar">
					<h2 id="pagar">Como você quer pagar</h2>
					<label class="choice">
						<input type="radio" name="metodo" value="pix" bind:group={demo.state.payMethod} />
						Pix
					</label>
					<label class="choice">
						<input type="radio" name="metodo" value="card" bind:group={demo.state.payMethod} />
						Cartão de crédito
					</label>

					{#if pixFor === 'first'}
						<div class="pix" role="status">
							{#if demo.state.payMethod === 'pix'}
								<Illustration kind="qr" label="QR do Pix (exemplo)" />
								<p>
									Pague {formatBrl(order.firstChargeCents)} pelo app do seu banco. O código expira em
									30 minutos.
								</p>
							{:else}
								<p>
									Na versão real, abre aqui a página de pagamento da empresa de cartão, com o valor
									de
									{formatBrl(order.firstChargeCents)}.
								</p>
							{/if}
							<p class="soft">
								O pedido só avança quando a empresa de pagamento confirma para o site.
							</p>
							<button class="btn btn-primary" onclick={payFirst}
								>Simular pagamento confirmado</button
							>
						</div>
					{:else}
						<div class="pay-actions">
							<button class="btn btn-primary" onclick={() => (pixFor = 'first')}>
								Aprovar e pagar {formatBrl(order.firstChargeCents)}
							</button>
							<button class="btn btn-quiet" onclick={() => (demo.state.paymentStep = 1)}>
								Voltar ao orçamento
							</button>
						</div>
					{/if}
				</section>
			{:else if stage === 'compra'}
				{#if order.settled}
					<NextStep
						owner="a loja"
						title="Compras concluídas"
						deadline="O que faltou já está voltando para você."
					>
						<p class="soft">
							{formatBrl(order.settlementCents)} voltam para o seu {demo.state.payMethod === 'pix'
								? 'Pix'
								: 'cartão'}. Agora eu recebo o pacote da loja online e confiro tudo com foto.
						</p>
					</NextStep>
				{:else}
					<NextStep
						owner="a loja"
						title="Estou comprando seus produtos"
						deadline="Compra prevista até {customerDay(hoursFromNow(72))}."
					>
						{#if !demo.purchaseStarted}
							<button class="btn btn-quiet" onclick={() => (note = 'cancelar')}>
								Cancelar e receber tudo de volta
							</button>
							{#if note === 'cancelar'}
								<p class="demo-note" role="status">
									Na versão real, o pedido é cancelado aqui e os {formatBrl(order.firstChargeCents)}
									voltam inteiros. Depois que a compra começa, esse botão some.
								</p>
							{/if}
						{/if}
					</NextStep>
				{/if}
			{:else if stage === 'conferencia' && !itemsArrived}
				<NextStep
					owner="a loja"
					title="Estou recebendo e conferindo seus itens"
					deadline="O pacote da Amazon JP chega por volta de {customerDay(
						hoursFromNow(48)
					)}. Você recebe as fotos de tudo o que chegou."
				/>
			{:else if stage === 'conferencia'}
				<NextStep
					owner="você"
					title={demo.state.photosOk
						? 'Obrigada! Vou preparar sua caixa'
						: 'Seus itens chegaram: veja as fotos'}
					deadline={demo.state.photosOk
						? 'Você recebe o peso e o frete exato quando a caixa fechar.'
						: `Se algo estiver errado, me avise até ${customerTime(hoursFromNow(24))}. Sem resposta, vale como conferido.`}
				>
					<div class="photos">
						<Illustration
							kind="bag"
							code={ORDER_CODE}
							label="Comprados na Don Quijote, no saquinho do seu pedido"
						/>
						<Illustration
							kind="bag"
							code={ORDER_CODE}
							label="Chegaram da Amazon JP e foram conferidos"
						/>
					</div>
					{#if !demo.state.photosOk}
						<div class="pay-actions">
							<button class="btn btn-primary" onclick={() => demo.approvePhotos()}
								>Está tudo certo</button
							>
							<button class="btn btn-quiet" onclick={() => (note = 'problema')}
								>Apontar problema</button
							>
						</div>
						{#if note === 'problema'}
							<p class="demo-note" role="status">
								Na versão real, você manda foto e texto do problema. A caixa só fecha depois que ele
								for resolvido: troca, devolução do valor ou aceite.
							</p>
						{/if}
					{/if}
				</NextStep>
			{:else if stage === 'caixa'}
				<NextStep
					owner="a loja"
					title="Estou preparando e pesando sua caixa"
					deadline="Caixa pronta até {customerDay(
						hoursFromNow(48)
					)}. Você recebe um e-mail com o peso e as fotos."
				/>
			{:else if stage === 'frete'}
				<NextStep
					owner="você"
					title="Pague o frete exato da sua caixa"
					deadline="Válido até {customerTime(hoursFromNow(7 * 24))}."
				>
					<div class="photos">
						<Illustration kind="box-open" label="Sua caixa aberta, antes de fechar" />
						<Illustration
							kind="box-scale"
							weight="{(demo.state.boxWeightGrams / 1000).toFixed(2).replace('.', ',')} kg"
							label="Fechada, na balança: {formatWeight(demo.state.boxWeightGrams)}"
						/>
					</div>
				</NextStep>

				<section class="block" aria-labelledby="declaracao">
					<h2 id="declaracao">O que vai na declaração da alfândega</h2>
					<p class="soft">
						Declarado como venda, pelo valor que você pagou, em inglês, como o correio pede.
					</p>
					<div class="table-wrap">
						<table>
							<thead>
								<tr
									><th scope="col">Item</th><th scope="col">Código HS</th><th scope="col">Valor</th
									></tr
								>
							</thead>
							<tbody>
								{#each order.shipped as line (line.slug)}
									<tr>
										<td>{line.customsNameEn}</td>
										<td>{line.hsCode}</td>
										<td>{formatJpy(Math.min(line.quotedJpy, line.paidJpy ?? line.quotedJpy))}</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
					<dl class="money">
						<div>
							<dt>Imposto na chegada, com o frete exato</dt>
							<dd>{formatBrl(order.boxTax.low)} a {formatBrl(order.boxTax.high)}</dd>
						</div>
					</dl>
				</section>

				<section class="block" aria-labelledby="pagar-frete">
					<h2 id="pagar-frete">Pagamento do frete</h2>
					<p class="soft">
						Entrega para {CUSTOMER.name}, {addressLine}. Ainda dá para corrigir o endereço até a
						etiqueta.
					</p>
					{#if pixFor === 'second'}
						<div class="pix" role="status">
							<Illustration kind="qr" label="QR do Pix (exemplo)" />
							<p>Pague {formatBrl(order.secondChargeCents)} pelo app do seu banco.</p>
							<button class="btn btn-primary" onclick={paySecond}
								>Simular pagamento confirmado</button
							>
						</div>
					{:else}
						<div class="pay-actions">
							<button class="btn btn-primary" onclick={() => (pixFor = 'second')}>
								Pagar frete {formatBrl(order.secondChargeCents)}
							</button>
							<button class="btn btn-quiet" onclick={() => (note = 'peso')}>Contestar o peso</button
							>
						</div>
						{#if note === 'peso'}
							<p class="demo-note" role="status">
								Na versão real, a loja pesa de novo antes de você pagar, e a cobrança é refeita.
							</p>
						{/if}
					{/if}
				</section>
			{:else if stage === 'postagem'}
				<NextStep
					owner="a loja"
					title="Frete pago! Vou postar sua caixa"
					deadline="Postagem até {customerDay(hoursFromNow(48))}, com rastreio e seguro."
				/>
			{:else if stage === 'transito'}
				<NextStep
					owner="o correio"
					title="Sua caixa está a caminho"
					deadline="Chegada prevista entre {customerDay(hoursFromNow(14 * 24))} e {customerDay(
						hoursFromNow(21 * 24)
					)}, mais o tempo da alfândega."
				>
					<CopyField label="Código de rastreio (Japan Post e Correios)" value={TRACKING_NUMBER} />
				</NextStep>

				<section class="block rules-box" aria-labelledby="imposto">
					<h2 id="imposto">Quando a caixa chegar ao Brasil</h2>
					<ol class="guide">
						<li>Os Correios avisam e a guia aparece no Minhas Importações, no site ou no app.</li>
						<li>Pague por Pix ou boleto em até 20 dias. Sem isso, a caixa volta ao Japão.</li>
						<li>Se o valor parecer errado, peça revisão uma única vez, antes de gerar a guia.</li>
					</ol>
					<p class="soft">
						Cuidado com golpes: os Correios não cobram imposto por WhatsApp nem por SMS com link.
					</p>
				</section>
			{:else if stage === 'entregue'}
				{#if demo.state.deliveredConfirmed}
					<NextStep owner="você" title="Pedido concluído" deadline="Obrigada pela compra!">
						<p class="soft">
							Se algo chegou errado ou com defeito, você ainda pode reportar em até 7 dias, com
							fotos.
						</p>
						<a class="btn btn-quiet" href={resolve('/demo/decisoes')}
							>Ver o que precisa de resposta</a
						>
					</NextStep>
				{:else}
					<NextStep owner="você" title="Sua caixa chegou?" deadline="O rastreio mostra a entrega.">
						<div class="pay-actions">
							<button class="btn btn-primary" onclick={() => demo.confirmReceived()}
								>Recebi minha caixa</button
							>
							<button class="btn btn-quiet" onclick={() => (note = 'problema-entrega')}
								>Reportar problema</button
							>
							<button class="btn btn-quiet" onclick={() => (note = 'desistir')}
								>Quero desistir</button
							>
						</div>
						{#if note === 'problema-entrega'}
							<p class="demo-note" role="status">
								Na versão real, você manda fotos da caixa por fora, por dentro e dos itens. Avaria e
								extravio têm o seguro do correio.
							</p>
						{:else if note === 'desistir'}
							<p class="demo-note" role="status">
								Você tem 7 dias a partir da entrega para desistir. A regra de devolução ainda vai
								ser definida com um advogado.
							</p>
						{/if}
					</NextStep>
				{/if}
			{/if}

			<section class="block" aria-labelledby="itens">
				<h2 id="itens">
					{reached('caixa')
						? 'O que vai na caixa'
						: `Seus itens (${countLabel(order.lines.length, 'item', 'itens')})`}
				</h2>
				<ul class="items">
					{#each order.lines as line (line.slug)}
						{@const status = lineStatus(line)}
						{#if !reached('caixa') || line.result?.kind === 'bought'}
							<li>
								<ProductThumb image={line.image} name={line.name} />
								<div>
									<p class="name">{line.name}</p>
									{#if reached('compra')}
										<p class="status {status.tone}">{status.text}</p>
									{:else}
										<p class="meta">
											{STORES[line.store].name}, {STORES[line.store].kind}. Peso medido:
											{formatWeight(line.measuredWeightGrams)}
										</p>
									{/if}
								</div>
								<span class="price"
									>{formatJpy(reached('pagamento') ? line.quotedJpy : line.estimateJpy)}</span
								>
							</li>
						{/if}
					{/each}
				</ul>
				{#if reached('caixa')}
					{#each order.lines.filter((line) => line.result?.kind === 'unavailable') as line (line.slug)}
						<p class="left-out">Ficou de fora: {line.name}. Esgotado, valor devolvido.</p>
					{/each}
				{/if}
			</section>

			{#if stage === 'carrinho'}
				<section class="block" aria-labelledby="como-paga">
					<h2 id="como-paga">Como você paga</h2>
					<dl class="money">
						<div>
							<dt>1º pagamento, depois do orçamento: produtos, frete interno e taxa</dt>
							<dd>
								{formatJpy(order.estimateProductsJpy + order.feesJpy)}
								<span>≈ {brl(order.estimateProductsJpy + order.feesJpy)}</span>
							</dd>
						</div>
						<div>
							<dt>2º pagamento, com a caixa pesada: o frete EMS exato</dt>
							<dd>
								até {formatJpy(order.estimatedEms?.priceJpy ?? 0)}
								<span>≈ {brl(order.estimatedEms?.priceJpy ?? 0)}</span>
							</dd>
						</div>
						<div>
							<dt>Na chegada, o imposto pago nos Correios</dt>
							<dd>{formatBrl(order.estimateTax.low)} a {formatBrl(order.estimateTax.high)}</dd>
						</div>
						<div class="door">
							<dt>Custo total estimado até a sua porta</dt>
							<dd>{formatBrl(order.doorLowCents)} a {formatBrl(order.doorHighCents)}</dd>
						</div>
					</dl>
					<p class="fine">
						Frete estimado para uma caixa de cerca de {formatWeight(order.estimatedWeightGrams)},
						com a embalagem, entregue no Brasil. O valor exato sai quando a caixa é pesada, antes de
						você pagar o frete.
					</p>
				</section>
			{/if}

			{#if reached('orcamento')}
				<Conversation as="cliente" />
			{/if}
		</div>

		<aside class="side" aria-label="Valores e andamento">
			{#if reached('frete')}
				<Nota
					title="2º pagamento"
					subtitle={reached('postagem') ? 'Pago por Pix' : 'Frete pela tabela oficial do EMS'}
					rows={secondRows}
					totalLabel="Total"
					totalValue={formatJpy(order.secondChargeJpy)}
					brl="≈ {formatBrl(order.secondChargeCents)}"
					stamp={reached('postagem') ? { kanji: '済', word: 'pago' } : undefined}
				/>
			{/if}

			<Nota
				title={reached('pagamento') ? '1º pagamento' : 'Estimativa do 1º pagamento'}
				subtitle={reached('compra')
					? `Pago por ${demo.state.payMethod === 'pix' ? 'Pix' : 'cartão'}`
					: reached('pagamento')
						? 'Orçamento conferido pela loja'
						: 'Pelos preços da vitrine'}
				rows={firstRows}
				totalLabel="Total"
				totalValue={formatJpy(firstTotal)}
				brl="≈ {brl(firstTotal)}"
				brlNote={reached('pagamento')
					? 'Cotação de hoje, válida por 72 horas.'
					: 'Câmbio aproximado.'}
				stamp={reached('compra') ? { kanji: '済', word: 'pago' } : undefined}
			/>

			{#if reached('compra') && order.settled && order.settlementJpy > 0}
				<Nota
					title="Devolução"
					subtitle="Acerto da compra, pelo mesmo meio de pagamento"
					rows={refundRows}
					totalLabel="Devolvido"
					totalValue={formatJpy(order.settlementJpy)}
					brl={formatBrl(order.settlementCents)}
					stamp={{ kanji: '返', word: 'devolvido' }}
				/>
			{/if}

			{#if reached('orcamento')}
				<section class="block" aria-labelledby="andamento">
					<h2 id="andamento">Andamento</h2>
					<Timeline steps={timeline} />
				</section>
			{/if}
		</aside>
	</div>
</main>

<style>
	.page {
		padding-top: 20px;
	}

	.crumb {
		font-size: 0.9375rem;
		color: var(--ink-soft);
	}

	.layout {
		display: grid;
		gap: 28px;
		margin-top: 14px;
	}

	.main,
	.side {
		display: grid;
		gap: 28px;
		align-content: start;
	}

	.block h2 {
		font-size: 1.375rem;
	}

	.soft {
		color: var(--ink-soft);
	}

	fieldset {
		margin: 12px 0 0;
		padding: 0;
		border: 0;
	}

	legend {
		font-weight: 700;
	}

	.choice {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		font-weight: 500;
		cursor: pointer;
	}

	.choice input {
		width: 20px;
		min-height: 20px;
		height: 20px;
		accent-color: var(--beni);
	}

	.rules {
		margin: 12px 0 0;
		padding-left: 20px;
	}

	.rules li + li {
		margin-top: 6px;
	}

	.rules-box {
		padding: 18px;
		background: var(--white);
		border: 1px solid var(--line);
	}

	.rules-box .btn {
		margin-top: 16px;
	}

	.money {
		margin: 12px 0 0;
		border-top: 1px solid var(--line);
	}

	.money div {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 16px;
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
	}

	.money dt {
		flex: 1 1 220px;
	}

	.money dd {
		margin: 0;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}

	.money dd span {
		display: block;
		font-weight: 400;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.money .door {
		font-family: var(--font-display);
		font-size: 1.125rem;
	}

	.fine {
		margin-top: 10px;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.facts {
		margin: 10px 0 0;
	}

	.facts div {
		display: grid;
		grid-template-columns: 9.5em 1fr;
		gap: 10px;
		padding: 8px 0;
		border-bottom: 1px solid var(--line);
	}

	.facts dt {
		color: var(--ink-soft);
	}

	.facts dd {
		margin: 0;
		font-weight: 700;
	}

	.saved,
	.why {
		margin-top: 8px;
		color: var(--ink-soft);
	}

	.why {
		font-size: 0.875rem;
	}

	.label-preview {
		margin-top: 14px;
		padding: 12px 14px;
		border: 1.5px dashed var(--ink-soft);
		background: var(--white);
	}

	.label-preview span {
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}

	.label-preview pre {
		margin: 6px 0 0;
		font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
		font-size: 0.875rem;
		white-space: pre-wrap;
	}

	.pay-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
		margin-top: 14px;
	}

	.pix {
		display: grid;
		gap: 10px;
		max-width: 340px;
		margin-top: 14px;
	}

	.demo-note {
		margin-top: 12px;
		padding: 10px 12px;
		border-left: 3px solid var(--info);
		background: var(--info-bg);
		font-size: 0.9375rem;
		color: var(--info);
	}

	.photos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		gap: 12px;
	}

	.items {
		margin: 12px 0 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--line);
	}

	.items li {
		display: grid;
		grid-template-columns: 64px 1fr auto;
		gap: 14px;
		align-items: center;
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
	}

	.name {
		font-weight: 500;
		line-height: 1.35;
	}

	.meta,
	.status {
		margin-top: 2px;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.status.ok {
		color: var(--ok);
	}

	.status.refund {
		color: var(--warn);
	}

	.price {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.left-out {
		margin-top: 10px;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.table-wrap {
		margin-top: 10px;
		overflow-x: auto;
	}

	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.9375rem;
		font-variant-numeric: tabular-nums;
	}

	th,
	td {
		padding: 8px 6px;
		border-bottom: 1px solid var(--line);
		text-align: left;
	}

	th {
		font-size: 0.8125rem;
		color: var(--ink-soft);
	}

	td:last-child,
	th:last-child {
		text-align: right;
	}

	.guide {
		margin: 12px 0;
		padding-left: 20px;
	}

	.guide li + li {
		margin-top: 6px;
	}

	@media (min-width: 960px) {
		.layout {
			grid-template-columns: minmax(0, 1fr) 380px;
			gap: 48px;
			align-items: start;
		}
	}
</style>
