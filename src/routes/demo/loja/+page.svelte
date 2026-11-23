<script lang="ts">
	import Conversation from '#lib/components/demo/Conversation.svelte';
	import CopyField from '#lib/components/demo/CopyField.svelte';
	import Illustration from '#lib/components/demo/Illustration.svelte';
	import PanelHeader from '#lib/components/demo/PanelHeader.svelte';
	import ProductThumb from '#lib/components/ProductThumb.svelte';
	import { STORE_NAME } from '#lib/config.ts';
	import { hoursFromNow, storeTime } from '#lib/demo/dates.ts';
	import { brlCents } from '#lib/demo/money.ts';
	import { buildOrder, type DemoLine } from '#lib/demo/order.ts';
	import {
		BOX_SIZES,
		CUSTOMER,
		ONLINE_ORDER_NUMBER,
		ORDER_CODE,
		OTHER_ORDERS_TO_QUOTE,
		STAGES,
		STORES,
		TRACKING_NUMBER,
		type StoreKey
	} from '#lib/demo/scenario.ts';
	import { demo } from '#lib/demo/state.svelte.ts';
	import { formatBrl, formatJpy, formatWeight } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	const order = $derived(buildOrder(data.demo, demo.state));
	const stage = $derived(demo.stageKey);

	// Estado só desta tela: campos em edição e marcações da irmã.
	let storeMode = $state(true);
	let differentFor = $state<string | null>(null);
	let differentPrice = $state<number | null>(null);
	let riskChecked = $state<Record<string, boolean>>({});
	let onlineMissing = $state<Record<string, boolean>>({
		'melano-cc-serum-premium-anti-manchas-20ml': true
	});
	let lastDigits = $state('4321');
	let photoTaken = $state({ online: false, inStore: false });

	const linesOf = (store: StoreKey) => order.lines.filter((line) => line.store === store);
	const riskLines = $derived(order.lines.filter((line) => line.risk));
	const allRisksChecked = $derived(riskLines.every((line) => riskChecked[line.slug]));

	const pendingPurchases = $derived(
		order.lines.filter((line) => !line.result || line.result.kind === 'searching').length
	);

	const estimatedBoxGrams = $derived(order.estimatedWeightGrams);
	const weightOutOfRange = $derived(
		demo.state.boxWeightGrams > estimatedBoxGrams * 1.2 ||
			demo.state.boxWeightGrams < estimatedBoxGrams * 0.2
	);

	const queue = $derived([
		{
			key: 'responder',
			title: 'Responder',
			count: 1,
			detail: 'Júlia M. perguntou sobre o prazo',
			active: false
		},
		{
			key: 'orcar',
			title: 'Orçar',
			count: OTHER_ORDERS_TO_QUOTE.length + (stage === 'orcamento' ? 1 : 0),
			detail:
				stage === 'orcamento'
					? `${CUSTOMER.name}: 7 itens, 4 linhas para conferir`
					: 'Júlia M. e Camila R.',
			active: stage === 'orcamento'
		},
		{
			key: 'comprar',
			title: 'Comprar',
			count: stage === 'compra' ? pendingPurchases : 0,
			detail: stage === 'compra' ? 'Don Quijote e Amazon JP' : 'Nada para comprar agora',
			active: stage === 'compra'
		},
		{
			key: 'chegou',
			title: 'Chegou e conferir',
			count:
				stage === 'conferencia'
					? Number(!demo.state.receivedOnline) + Number(!demo.state.checkedInStore)
					: 0,
			detail:
				stage === 'conferencia'
					? 'Pacote da Amazon JP e itens da Don Quijote'
					: 'Nenhum pacote esperado',
			active: stage === 'conferencia'
		},
		{
			key: 'caixas',
			title: 'Fechar caixas',
			count: stage === 'caixa' ? 1 : 0,
			detail: stage === 'caixa' ? `Pedido ${ORDER_CODE}, tudo conferido` : 'Nenhuma caixa pronta',
			active: stage === 'caixa'
		},
		{
			key: 'postar',
			title: 'Etiquetar e postar',
			count: stage === 'postagem' ? 1 : 0,
			detail:
				stage === 'postagem'
					? 'Frete pago: 14 dias para postar depois da etiqueta'
					: 'Nada para postar',
			active: stage === 'postagem'
		},
		{
			key: 'problemas',
			title: 'Problemas',
			count: 1,
			detail: 'Compra atrasada: Rakuten, pedido R8T3HQ6W',
			active: false
		},
		{
			key: 'cliente',
			title: 'Aguardando a cliente',
			count: stage === 'pagamento' || stage === 'frete' ? 1 : 0,
			detail:
				stage === 'pagamento'
					? `${CUSTOMER.name}: orçamento enviado`
					: stage === 'frete'
						? `${CUSTOMER.name}: frete da caixa`
						: 'Ninguém para lembrar',
			active: false
		}
	]);

	function bought(line: DemoLine, paidJpy: number) {
		demo.setResult(line.slug, { kind: 'bought', paidDeltaJpy: paidJpy - line.quotedJpy });
		differentFor = null;
		differentPrice = null;
	}

	function confirmDifferent(line: DemoLine, absorb: boolean) {
		if (differentPrice === null || differentPrice <= 0) return;
		if (differentPrice > line.ceilingJpy && !absorb) {
			demo.setResult(line.slug, { kind: 'unavailable' });
			differentFor = null;
			differentPrice = null;
			return;
		}
		// Acima do teto e a irmã escolhe comprar: a cliente paga o orçado e a loja absorve a diferença.
		bought(line, absorb ? line.quotedJpy : differentPrice);
	}

	function resultLabel(line: DemoLine): string {
		const result = line.result;
		if (!result) return '';
		if (result.kind === 'searching') return 'Não achei nesta visita: continua na lista';
		if (result.kind === 'unavailable') return 'Em falta: o valor volta para a cliente';
		return `Peguei por ${formatJpy(line.paidJpy ?? line.quotedJpy)}`;
	}

	function registerOnline() {
		for (const line of linesOf('amazon')) {
			demo.setResult(
				line.slug,
				onlineMissing[line.slug] ? { kind: 'unavailable' } : { kind: 'bought', paidDeltaJpy: 0 }
			);
		}
		demo.registerOnlinePurchase();
	}

	const onlineTotal = $derived(
		linesOf('amazon')
			.filter((line) => !onlineMissing[line.slug])
			.reduce((total, line) => total + line.quotedJpy, 0)
	);

	const inStoreTotal = $derived(
		linesOf('donki').reduce(
			(total, line) => total + (line.result?.kind === 'bought' ? (line.paidJpy ?? 0) : 0),
			0
		)
	);

	const asciiAddress = 'Rua das Acacias, 123, apto 45, Vila Mariana, Sao Paulo - SP';
</script>

<svelte:head>
	<title>Painel · {STORE_NAME}</title>
</svelte:head>

<PanelHeader />

<main id="conteudo" class="wrap page">
	<div class="layout">
		<section id="agora" class="queue" aria-labelledby="agora-titulo">
			<h1 id="agora-titulo">Agora</h1>
			<p class="soft">Do prazo mais próximo para o mais distante.</p>
			<ul>
				{#each queue as row (row.key)}
					<li class:active={row.active} class:empty={row.count === 0}>
						<span class="count">{row.count}</span>
						<span class="text">
							<strong>{row.title}</strong>
							<span>{row.detail}</span>
						</span>
						{#if row.active}<span class="badge">Este pedido</span>{/if}
					</li>
				{/each}
			</ul>
		</section>

		<div class="work">
			<section id="tarefa" class="task" aria-labelledby="tarefa-titulo">
				<p class="order-line">
					Pedido <strong>{ORDER_CODE}</strong>, de {CUSTOMER.name}. Etapa: {STAGES[demo.stage]
						.title}
				</p>

				{#if stage === 'carrinho'}
					<h2 id="tarefa-titulo">Nada a fazer neste pedido ainda</h2>
					<p class="soft">
						A cliente está montando o pedido. Ele aparece em "Orçar" assim que ela enviar.
					</p>
				{:else if stage === 'orcamento'}
					<h2 id="tarefa-titulo">Orçar em lote</h2>
					<p class="soft">
						O orçamento já vem preenchido pela vitrine. Só as linhas marcadas pedem que você confira
						na loja. Câmbio de hoje: R$ {(data.demo.brlCentsPerHundredJpy / 100)
							.toFixed(2)
							.replace('.', ',')}
						por ¥100, válido até {storeTime(hoursFromNow(20))}.
					</p>

					<article class="card">
						<header>
							<h3>{CUSTOMER.name}</h3>
							<span>{ORDER_CODE}, 7 itens</span>
						</header>
						<ul class="quote-lines">
							{#each order.lines as line (line.slug)}
								<li class:risk={line.risk}>
									<span class="name">
										{line.name}
										{#if line.risk}<span class="risk-text">{line.risk}</span>{/if}
									</span>
									<span class="price">
										{#if line.quotedJpy !== line.estimateJpy}
											<s>{formatJpy(line.estimateJpy)}</s>
										{/if}
										{formatJpy(line.quotedJpy)}
									</span>
									{#if line.risk}
										<label class="check">
											<input type="checkbox" bind:checked={riskChecked[line.slug]} />
											Conferido
										</label>
									{/if}
								</li>
							{/each}
						</ul>
					</article>

					{#each OTHER_ORDERS_TO_QUOTE as other (other.code)}
						<article class="card compact">
							<header>
								<h3>{other.customer}</h3>
								<span>{other.code}, {other.items} {other.items === 1 ? 'item' : 'itens'}</span>
							</header>
							<p class="soft">{other.note}: pronto para enviar.</p>
						</article>
					{/each}

					<div class="actions">
						<button
							class="btn btn-primary"
							disabled={!allRisksChecked}
							onclick={() => demo.sendQuote()}
						>
							Enviar os {OTHER_ORDERS_TO_QUOTE.length + 1} orçamentos
						</button>
						{#if !allRisksChecked}
							<span class="soft">Marque as linhas conferidas para liberar o envio.</span>
						{/if}
					</div>
				{:else if stage === 'pagamento'}
					<h2 id="tarefa-titulo">Aguardando a cliente aprovar e pagar</h2>
					<p class="soft">
						O orçamento vale até {storeTime(hoursFromNow(72))}. A cliente recebe um lembrete 24
						horas antes. Você só compra quando a empresa de pagamento confirmar para o site.
					</p>
				{:else if stage === 'compra'}
					<h2 id="tarefa-titulo">Comprar</h2>
					{#if order.settled}
						<div class="done-box" role="status">
							<p>
								<strong>Compras concluídas.</strong> A devolução de {formatJpy(order.settlementJpy)}
								(≈ {formatBrl(order.settlementCents)}) saiu sozinha para a cliente.
							</p>
							<button class="btn btn-primary" onclick={() => demo.goToArrival()}
								>Ir para a chegada</button
							>
						</div>
					{/if}

					<section class="store" aria-labelledby="loja-fisica">
						<header class="store-head">
							<h3 id="loja-fisica">{STORES.donki.name} <span>({STORES.donki.kind})</span></h3>
							<label class="check">
								<input type="checkbox" bind:checked={storeMode} />
								Modo loja
							</label>
						</header>
						<ul class="shelf" class:big={storeMode}>
							{#each linesOf('donki') as line (line.slug)}
								<li>
									<ProductThumb image={line.image} name={line.name} />
									<div class="info">
										<p class="name">{line.name}</p>
										<p class="ceiling">
											Pode pagar até <strong>{formatJpy(line.ceilingJpy)}</strong>
										</p>
										{#if line.result}
											<p class="result {line.result.kind}">
												{resultLabel(line)}
												<button
													type="button"
													class="undo"
													onclick={() => demo.clearResult(line.slug)}>Desfazer</button
												>
											</p>
										{:else if differentFor === line.slug}
											<div class="different">
												<label for="preco-{line.slug}">Preço na etiqueta (¥)</label>
												<input
													id="preco-{line.slug}"
													type="number"
													inputmode="numeric"
													min="1"
													bind:value={differentPrice}
												/>
												{#if differentPrice !== null && differentPrice > line.ceilingJpy}
													<p class="warn">
														Acima do teto: pela regra da cliente, vira falta e o valor volta.
													</p>
													<div class="buttons">
														<button
															type="button"
															class="btn btn-quiet"
															onclick={() => confirmDifferent(line, false)}>Não comprar</button
														>
														<button
															type="button"
															class="btn btn-quiet"
															onclick={() => confirmDifferent(line, true)}
															>Comprar e absorver</button
														>
													</div>
												{:else}
													<button
														type="button"
														class="btn btn-primary"
														onclick={() => confirmDifferent(line, false)}>Confirmar</button
													>
												{/if}
											</div>
										{:else}
											<div class="buttons">
												<button
													type="button"
													class="btn btn-primary"
													onclick={() => bought(line, line.quotedJpy)}>Peguei</button
												>
												<button
													type="button"
													class="btn btn-quiet"
													onclick={() => (
														(differentFor = line.slug),
														(differentPrice = line.paidJpy ?? line.quotedJpy)
													)}>Preço diferente</button
												>
												<button
													type="button"
													class="btn btn-quiet"
													onclick={() => demo.setResult(line.slug, { kind: 'searching' })}
													>Não achei</button
												>
												<button
													type="button"
													class="btn btn-quiet"
													onclick={() => demo.setResult(line.slug, { kind: 'unavailable' })}
													>Desistir de procurar</button
												>
											</div>
										{/if}
									</div>
								</li>
							{/each}
						</ul>
						<div class="visit">
							<p>Total desta visita: <strong>{formatJpy(inStoreTotal)}</strong></p>
							<button
								type="button"
								class="btn btn-quiet"
								disabled={demo.state.visitClosed || linesOf('donki').some((line) => !line.result)}
								onclick={() => demo.closeVisit()}
							>
								{demo.state.visitClosed ? 'Visita concluída' : 'Concluir visita'}
							</button>
						</div>
					</section>

					<section class="store" aria-labelledby="loja-online">
						<header class="store-head">
							<h3 id="loja-online">{STORES.amazon.name} <span>({STORES.amazon.kind})</span></h3>
						</header>
						{#if demo.state.onlineRegistered}
							<p class="result bought">
								Compra registrada: pedido {ONLINE_ORDER_NUMBER}, previsão de chegada em
								{storeTime(hoursFromNow(48))}.
							</p>
						{:else if !demo.state.onlineStarted}
							<p class="soft">
								{linesOf('amazon').length} itens de 1 pedido. Tocar em "Vou comprar agora" avisa o site
								que a compra começou: a cliente não consegue mais cancelar pelo botão.
							</p>
							<button
								type="button"
								class="btn btn-primary"
								onclick={() => demo.startOnlinePurchase()}>Vou comprar agora</button
							>
						{:else}
							<ul class="online">
								{#each linesOf('amazon') as line (line.slug)}
									<li>
										<span>{line.name}</span>
										<label class="check">
											<input type="checkbox" bind:checked={onlineMissing[line.slug]} />
											Esgotado
										</label>
									</li>
								{/each}
							</ul>
							<div class="register">
								<label for="pedido-loja">Número do pedido na loja</label>
								<input id="pedido-loja" value={ONLINE_ORDER_NUMBER} readonly />
								<p>
									Total pago: <strong>{formatJpy(onlineTotal)}</strong>. Previsão: {storeTime(
										hoursFromNow(48)
									)}.
								</p>
								<button type="button" class="btn btn-primary" onclick={registerOnline}
									>Registrar compra</button
								>
							</div>
						{/if}
					</section>
				{:else if stage === 'conferencia'}
					<h2 id="tarefa-titulo">Chegou e conferir</h2>

					<section class="store" aria-labelledby="chegou">
						<h3 id="chegou">Chegou pacote</h3>
						<label for="digitos">Últimos 4 dígitos do pedido na loja</label>
						<input id="digitos" inputmode="numeric" maxlength="4" bind:value={lastDigits} />
						{#if ONLINE_ORDER_NUMBER.endsWith(lastDigits) && lastDigits.length === 4}
							<p class="match">
								{STORES.amazon.name}, pedido {ONLINE_ORDER_NUMBER}: {linesOf('amazon')
									.filter((line) => line.result?.kind === 'bought')
									.map((line) => line.name)
									.join(', ')}.
							</p>
							{#if demo.state.receivedOnline}
								<p class="result bought">Conferido e fotografado.</p>
							{:else if photoTaken.online}
								<Illustration
									kind="bag"
									code={ORDER_CODE}
									label="Foto dos itens no saquinho do pedido"
								/>
								<button type="button" class="btn btn-primary" onclick={() => demo.receiveOnline()}
									>Tudo certo</button
								>
							{:else}
								<button
									type="button"
									class="btn btn-quiet"
									onclick={() => (photoTaken.online = true)}>Tirar foto</button
								>
							{/if}
						{/if}
					</section>

					<section class="store" aria-labelledby="em-casa">
						<h3 id="em-casa">Conferir em casa: {STORES.donki.name}</h3>
						<p class="soft">
							{linesOf('donki').filter((line) => line.result?.kind === 'bought').length} itens comprados
							na loja física. Separe no saquinho com o código do pedido e fotografe sem a etiqueta de
							endereço.
						</p>
						{#if demo.state.checkedInStore}
							<p class="result bought">Conferido e fotografado.</p>
						{:else if photoTaken.inStore}
							<Illustration
								kind="bag"
								code={ORDER_CODE}
								label="Foto dos itens no saquinho do pedido"
							/>
							<button type="button" class="btn btn-primary" onclick={() => demo.checkInStore()}
								>Tudo certo</button
							>
						{:else}
							<button
								type="button"
								class="btn btn-quiet"
								onclick={() => (photoTaken.inStore = true)}>Tirar foto</button
							>
						{/if}
					</section>

					{#if demo.state.receivedOnline && demo.state.checkedInStore}
						<div class="done-box" role="status">
							<p>
								{demo.state.photosOk
									? 'A cliente conferiu as fotos.'
									: 'Fotos enviadas: a cliente tem 24 horas para apontar algum problema.'}
							</p>
							<button type="button" class="btn btn-primary" onclick={() => demo.goToBox()}
								>Ir para a caixa</button
							>
						</div>
					{/if}
				{:else if stage === 'caixa'}
					<h2 id="tarefa-titulo">Fechar a caixa</h2>
					<fieldset class="sizes">
						<legend>Tamanho da caixa</legend>
						{#each BOX_SIZES as size (size.key)}
							<label class="size">
								<input type="radio" name="caixa" value={size.key} bind:group={demo.state.boxSize} />
								<span>{size.key}</span>
							</label>
						{/each}
					</fieldset>
					<div class="weight">
						<label for="peso">Peso na balança (gramas)</label>
						<input
							id="peso"
							type="number"
							inputmode="numeric"
							min="1"
							max="30000"
							bind:value={demo.state.boxWeightGrams}
						/>
						<p class="soft">Estimativa do pedido: {formatWeight(estimatedBoxGrams)}.</p>
						{#if weightOutOfRange}
							<p class="warn">
								Peso muito diferente do estimado. Confira a balança antes de fechar.
							</p>
						{/if}
					</div>
					<div class="photos">
						<Illustration kind="box-open" label="Caixa aberta" />
						<Illustration
							kind="box-scale"
							weight="{((demo.state.boxWeightGrams || 0) / 1000).toFixed(2).replace('.', ',')} kg"
							label="Caixa fechada na balança"
						/>
					</div>
					<dl class="calc">
						<div>
							<dt>EMS para o Brasil</dt>
							<dd>
								{order.boxRate
									? `${formatJpy(order.boxRate.priceJpy)} (faixa até ${formatWeight(order.boxRate.maxWeightGrams)})`
									: 'Acima da tabela'}
							</dd>
						</div>
						<div>
							<dt>Valor declarado (o que a cliente pagou)</dt>
							<dd>{formatJpy(order.declaredJpy)}</dd>
						</div>
						<div>
							<dt>Seguro</dt>
							<dd>
								{order.boxInsuranceJpy === 0
									? 'Incluso até ¥20.000'
									: formatJpy(order.boxInsuranceJpy)}
							</dd>
						</div>
						<div class="total">
							<dt>2º pagamento da cliente</dt>
							<dd>
								{formatJpy(order.secondChargeJpy)} (≈ {formatBrl(
									brlCents(order.secondChargeJpy, order.rate)
								)})
							</dd>
						</div>
					</dl>
					<button
						type="button"
						class="btn btn-primary"
						disabled={!order.boxRate || !demo.state.boxWeightGrams}
						onclick={() => demo.closeBox()}
					>
						Fechar caixa e cobrar frete
					</button>
				{:else if stage === 'frete'}
					<h2 id="tarefa-titulo">Aguardando a cliente pagar o frete</h2>
					<p class="soft">
						Ela recebeu as fotos, o peso e o valor de {formatJpy(order.secondChargeJpy)}. O
						pagamento vale por 7 dias, com lembretes no 2º e no 5º dia. Se o peso estiver errado, dá
						para reabrir a caixa enquanto o frete não for pago.
					</p>
				{:else if stage === 'postagem'}
					<h2 id="tarefa-titulo">Etiqueta e postagem</h2>
					<p class="soft">
						Copie cada campo para o My Page do Japan Post, na mesma ordem. Com 3 ou mais itens, gere
						a etiqueta pelo computador: o celular não gera o código 2D.
					</p>
					<div class="fields">
						<CopyField label="Nome (como no CPF)" value={CUSTOMER.name} />
						<CopyField label="Endereço" value={asciiAddress} />
						<CopyField label="CEP" value={CUSTOMER.postalCode} />
						<CopyField label="País" value="BRAZIL" />
						<CopyField
							label="CPF (campo TAX)"
							value={CUSTOMER.cpf}
							masked="•••.•••.{CUSTOMER.cpf.slice(8)}"
						/>
						{#each order.shipped as line (line.slug)}
							<CopyField
								label="Conteúdo: HS {line.hsCode}, 1 unidade, {formatJpy(
									Math.min(line.quotedJpy, line.paidJpy ?? line.quotedJpy)
								)}"
								value={line.customsNameEn}
							/>
						{/each}
						<CopyField label="Peso total" value="{demo.state.boxWeightGrams} g" />
					</div>
					{#if demo.state.labelRegistered}
						<div class="done-box" role="status">
							<p>Etiqueta registrada com o rastreio {TRACKING_NUMBER}. Poste em até 14 dias.</p>
							<button type="button" class="btn btn-primary" onclick={() => demo.post()}
								>Postei</button
							>
						</div>
					{:else}
						<div class="register">
							<label for="rastreio">Código de rastreio da etiqueta</label>
							<input id="rastreio" value={TRACKING_NUMBER} readonly />
							<button type="button" class="btn btn-primary" onclick={() => demo.registerLabel()}
								>Registrar etiqueta</button
							>
						</div>
					{/if}
				{:else if stage === 'transito'}
					<h2 id="tarefa-titulo">Em trânsito</h2>
					<p class="soft">
						Postada hoje com o rastreio {TRACKING_NUMBER}. Se não houver entrega em 30 dias, o
						painel avisa para abrir uma investigação no correio.
					</p>
					<button type="button" class="btn btn-quiet" onclick={() => demo.deliver()}
						>Marcar entregue</button
					>
				{:else}
					<h2 id="tarefa-titulo">Pedido entregue</h2>
					<dl class="calc">
						<div>
							<dt>1º pagamento recebido</dt>
							<dd>{formatJpy(order.firstChargeJpy)}</dd>
						</div>
						<div>
							<dt>Devolução do que faltou</dt>
							<dd>− {formatJpy(order.settlementJpy)}</dd>
						</div>
						<div>
							<dt>2º pagamento (frete)</dt>
							<dd>{formatJpy(order.secondChargeJpy)}</dd>
						</div>
						<div class="total">
							<dt>Recebido neste pedido</dt>
							<dd>
								{formatJpy(order.firstChargeJpy - order.settlementJpy + order.secondChargeJpy)}
							</dd>
						</div>
					</dl>
					<p class="soft">
						O resumo do painel soma só o que foi pago de verdade, menos as devoluções. Nada de
						estimativa.
					</p>
				{/if}
			</section>

			<Conversation as="loja" />
		</div>
	</div>
</main>

<style>
	.page {
		padding-top: 24px;
	}

	.layout {
		display: grid;
		gap: 28px;
	}

	.soft {
		color: var(--ink-soft);
	}

	.queue h1 {
		font-size: 1.75rem;
	}

	.queue ul {
		margin: 12px 0 0;
		padding: 0;
		list-style: none;
		border-top: 2px solid var(--ink);
	}

	.queue li {
		display: grid;
		grid-template-columns: 40px 1fr auto;
		gap: 12px;
		align-items: center;
		padding: 10px 6px;
		border-bottom: 1px solid var(--line);
	}

	.queue li.empty {
		color: var(--ink-soft);
	}

	.queue li.active {
		background: var(--blush);
		box-shadow: inset 3px 0 0 var(--beni);
	}

	.count {
		font-family: var(--font-display);
		font-size: 1.5rem;
		text-align: center;
		font-variant-numeric: tabular-nums;
	}

	.empty .count {
		color: var(--line);
	}

	.text {
		display: grid;
		line-height: 1.35;
	}

	.text span {
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.badge {
		padding: 2px 8px;
		border-radius: 999px;
		background: var(--beni);
		font-size: 0.75rem;
		font-weight: 700;
		color: var(--white);
	}

	/* No celular a tarefa vem antes da fila: é o que a irmã veio fazer. */
	.work {
		order: -1;
		display: grid;
		gap: 32px;
		align-content: start;
	}

	.task {
		display: grid;
		gap: 16px;
		align-content: start;
		padding: 20px;
		background: var(--white);
		box-shadow: 0 1px 2px rgb(42 24 32 / 0.12);
	}

	.order-line {
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.task h2 {
		font-size: 1.5rem;
	}

	.card {
		padding: 14px;
		border: 1px solid var(--line);
		border-radius: var(--radius);
	}

	.card header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 12px;
	}

	.card header span {
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.quote-lines {
		margin: 10px 0 0;
		padding: 0;
		list-style: none;
	}

	.quote-lines li {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 4px 12px;
		padding: 8px 0;
		border-top: 1px solid var(--line);
	}

	.quote-lines li.risk {
		margin: 0 -8px;
		padding: 8px;
		background: var(--warn-bg);
	}

	.risk-text {
		display: block;
		font-size: 0.8125rem;
		color: var(--warn);
	}

	.price {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}

	.price s {
		margin-right: 6px;
		font-weight: 400;
		color: var(--ink-soft);
	}

	.check {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 40px;
		font-weight: 500;
		cursor: pointer;
	}

	.check input,
	.size input {
		width: 20px;
		min-height: 20px;
		height: 20px;
		accent-color: var(--beni);
	}

	.actions,
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.store {
		display: grid;
		gap: 10px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
	}

	.store-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.store-head span {
		font-weight: 400;
		color: var(--ink-soft);
	}

	.shelf {
		display: grid;
		gap: 4px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.shelf li {
		display: grid;
		grid-template-columns: 64px 1fr;
		gap: 14px;
		padding: 10px 0;
		border-bottom: 1px solid var(--line);
	}

	/* Na prateleira, os botões ficam em duas colunas, largos para o dedo. */
	.shelf .buttons {
		display: grid;
		grid-template-columns: 1fr 1fr;
	}

	.shelf .buttons .btn {
		padding: 10px 8px;
	}

	.shelf.big .name {
		font-size: 1.125rem;
	}

	.shelf.big .btn {
		min-height: 52px;
	}

	.name {
		font-weight: 500;
		line-height: 1.35;
	}

	.ceiling {
		margin: 2px 0 8px;
		font-size: 0.9375rem;
	}

	.result {
		font-size: 0.9375rem;
		font-weight: 700;
	}

	.result.bought {
		color: var(--ok);
	}

	.result.unavailable,
	.result.searching {
		color: var(--warn);
	}

	.undo {
		margin-left: 8px;
		border: 0;
		background: none;
		font-family: inherit;
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--beni);
		text-decoration: underline;
		cursor: pointer;
	}

	.different {
		display: grid;
		gap: 8px;
		max-width: 320px;
	}

	.warn {
		font-size: 0.875rem;
		font-weight: 700;
		color: var(--warn);
	}

	.visit,
	.register {
		display: grid;
		gap: 8px;
		max-width: 420px;
	}

	.online {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.online li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 6px 0;
		border-bottom: 1px solid var(--line);
	}

	.match {
		font-weight: 500;
	}

	.done-box {
		display: grid;
		gap: 10px;
		padding: 14px;
		border-left: 3px solid var(--ok);
		background: var(--ok-bg);
		color: var(--ok);
	}

	.done-box .btn {
		justify-self: start;
	}

	.sizes {
		display: flex;
		gap: 10px;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.sizes legend {
		margin-bottom: 8px;
		font-weight: 700;
	}

	.size {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		min-height: 44px;
		padding: 6px 14px;
		border: 1.5px solid var(--ink);
		border-radius: var(--radius);
		cursor: pointer;
	}

	.size:has(input:checked) {
		background: var(--blush);
	}

	.weight {
		display: grid;
		gap: 6px;
		max-width: 320px;
	}

	.photos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
		gap: 12px;
	}

	.calc {
		margin: 0;
		border-top: 1px solid var(--line);
	}

	.calc div {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 4px 16px;
		padding: 8px 0;
		border-bottom: 1px solid var(--line);
	}

	.calc dd {
		margin: 0;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.calc .total {
		font-family: var(--font-display);
		font-size: 1.125rem;
	}

	.fields {
		display: grid;
	}

	.task > .btn {
		justify-self: start;
	}

	@media (min-width: 700px) {
		.shelf .buttons {
			grid-template-columns: repeat(4, auto);
			justify-content: start;
		}

		.shelf .buttons .btn {
			padding: 10px 16px;
		}
	}

	@media (min-width: 960px) {
		.layout {
			grid-template-columns: 340px minmax(0, 1fr);
			gap: 40px;
			align-items: start;
		}

		.work {
			order: 0;
		}
	}
</style>
