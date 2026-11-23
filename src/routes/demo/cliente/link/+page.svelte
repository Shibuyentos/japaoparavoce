<script lang="ts">
	import { resolve } from '$app/paths';
	import CustomerHeader from '#lib/components/demo/CustomerHeader.svelte';
	import { STORE_NAME } from '#lib/config.ts';
	import { customerTime, hoursFromNow } from '#lib/demo/dates.ts';

	let url = $state('https://item.rakuten.co.jp/exemplo/protetor-labial-sakura/');
	let description = $state('Protetor labial da edição de primavera, cor rosa clara');
	let variant = $state('Cor 02 (rosa clara)');
	let quantity = $state(2);
	let sent = $state(false);

	function send(event: SubmitEvent) {
		event.preventDefault();
		sent = true;
	}
</script>

<svelte:head>
	<title>Pedir por link · {STORE_NAME}</title>
</svelte:head>

<CustomerHeader />

<main id="conteudo" class="wrap page">
	<h1>Quero algo que não está na vitrine</h1>
	<p class="lead">
		Mande o link da loja japonesa ou uma foto do produto. Eu confiro preço, estoque e se ele pode ir
		pelo correio, e o orçamento chega no seu pedido, como qualquer outro.
	</p>

	{#if sent}
		<section class="sent" role="status" aria-labelledby="enviado">
			<h2 id="enviado">Pedido enviado</h2>
			<p>
				O orçamento sai até {customerTime(hoursFromNow(24))}, no seu horário. Daí em diante, o
				pedido segue igual ao da vitrine: você aprova, paga, eu compro, confiro com foto e mando a
				caixa.
			</p>
			<h3>O que eu preencho antes de orçar</h3>
			<ul>
				<li>A loja e o preço confirmados no site dela</li>
				<li>
					O peso aproximado e a categoria, que sugere a descrição em inglês e o código da alfândega
				</li>
				<li>Se o produto pode ir pelo correio: álcool, spray, bateria e outros itens restritos</li>
			</ul>
			<a class="btn btn-quiet" href={resolve('/demo/cliente')}>Voltar para o meu pedido</a>
		</section>
	{:else}
		<form class="form" onsubmit={send}>
			<div>
				<label for="link">Link do produto</label>
				<input id="link" type="url" bind:value={url} placeholder="https://" />
				<p class="hint">Ou mande uma foto, se não tiver o link.</p>
			</div>
			<div>
				<label for="foto">Foto do produto (opcional)</label>
				<input id="foto" type="file" accept="image/*" />
			</div>
			<div>
				<label for="descricao">O que é</label>
				<textarea id="descricao" rows="2" maxlength="300" bind:value={description}></textarea>
			</div>
			<div>
				<label for="variacao">Cor, tamanho ou versão</label>
				<input id="variacao" bind:value={variant} />
			</div>
			<div>
				<label for="quantidade">Quantidade</label>
				<input
					id="quantidade"
					type="number"
					inputmode="numeric"
					min="1"
					max="20"
					bind:value={quantity}
				/>
			</div>
			<button class="btn btn-primary">Pedir orçamento</button>
		</form>
	{/if}
</main>

<style>
	.page {
		max-width: 680px;
		padding-top: 28px;
	}

	.form {
		margin-top: 24px;
	}

	.hint {
		margin-top: 4px;
		font-size: 0.875rem;
		color: var(--ink-soft);
	}

	.sent {
		display: grid;
		gap: 12px;
		margin-top: 24px;
		padding: 22px 20px;
		border-left: 4px solid var(--ok);
		background: var(--white);
	}

	.sent h2 {
		font-size: 1.5rem;
	}

	.sent ul {
		margin: 0;
		padding-left: 20px;
		color: var(--ink-soft);
	}

	.sent .btn {
		justify-self: start;
	}
</style>
