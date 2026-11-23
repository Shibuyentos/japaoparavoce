# Pedido inteiro no site: desenho

- **Data:** 23/11/2026
- **Situação:** aguardando aprovação
- **Escopo:** este repositório, a loja "Do Japão Pra Você"
- **Base:** pesquisa com checagem de fatos feita em 17/11/2026 (pagamentos, envio e alfândega, atendimento, confiança e LGPD, referências de mercado), quatro desenhos independentes avaliados por três juízes, uma síntese e uma revisão adversarial com 29 cenários de falha. As fontes principais estão no fim do documento.

Convenções do texto:

- **[pesquisa]**: fato da pesquisa checada.
- **[código]**: conferido lendo o repositório.
- **(inferência)**: conclusão do desenho, sem fonte direta.
- **(provisório)**: depende do usuário, da irmã ou de um profissional. Cada item provisório está na seção 19, com o padrão adotado até a confirmação.

---

## 1. Por que

Hoje o site monta o pedido da vitrine, mas o resto acontece no direct do Instagram: orçamento, pagamento, rastreio e conversa. Os outros dois serviços, pedido por link ou foto e redirecionamento, acontecem inteiros no direct. Navegando o site, um pedido chegou a "Enviado" ainda com "Total estimado" e "frete a combinar". Ele não guarda endereço, valor final, pagamento nem rastreio, e o painel soma estimativas [código].

O pedido do usuário:

- tudo acontece no site, e o Instagram fica opcional;
- há um canal de atendimento no próprio site;
- a compra nos fornecedores funciona com a Amazon e com várias outras lojas;
- os dois caminhos de entrega ficam planejados: loja → casa da irmã → cliente e loja → cliente;
- o fluxo é "o mais fácil, facilitado, rápido, eficiente, com taxa de possível erro mínima";
- a identidade e o acabamento são profissionais, prontos para uso real, e transmitem segurança e confiabilidade.

O projeto tem dois donos de valor: a operação real da irmã, que mora no Japão e toca a loja sozinha, e o portfólio do usuário, dev fullstack júnior. Por isso tudo precisa ser construível e mantido por ele.

## 2. Objetivos, não objetivos e antiobjetivos

### Objetivos

1. O pedido inteiro no site, para os três serviços, num modelo só: pedido, orçamento, aceite, pagamento, compra, conferência, caixa, frete, postagem, rastreio, entrega e problemas.
2. Duas cobranças por pedido, as duas confirmadas pelo servidor. A irmã só compra e só posta com o pagamento confirmado.
3. Para a cliente, o dinheiro claro antes de cada pagamento, um "Próximo passo" com dono e prazo, e provas que ela consegue conferir: fotos, peso na balança, linha da tabela de frete e linha do tempo.
4. Para a irmã, uma fila de trabalho no celular com o mínimo de toques e de digitação, e exceções resolvidas por regras escolhidas antes, não por conversa.
5. Erro mínimo: estados validados no servidor, idempotência no dinheiro e nos avisos, invariantes testadas e dados de envio validados.
6. Segurança e privacidade de nível 1 do ASVS antes de receber dinheiro, segundo fator no painel e LGPD e APPI atendidas.
7. Manter a identidade atual, "a prateleira e a nota": rosa e branco, títulos serifados, torii, produtos em prateleira, resumo em forma de nota fiscal e pedido como linha do tempo.

### Não objetivos (fora desta versão)

- Compra automática nas lojas. Fora a Amazon Business, nenhuma loja da lista é conhecida por aceitar pedido de comprador por API, e robô que preenche checkout viola termos e quebra [pesquisa]. O modelo fica pronto para uma integração oficial, loja por loja.
- Chat ao vivo. Com 12 h de fuso e uma pessoa só, a conversa é assíncrona [pesquisa].
- Telas do caminho loja → cliente. Nenhuma loja pesquisada confirmou entrega direta ao Brasil [pesquisa]; só o modelo de dados fica pronto.
- Destinos além do Brasil no lançamento. Os outros aparecem como "sob consulta" (provisório).
- Redirecionamento antes de um parecer sobre a lei japonesa contra lavagem de dinheiro (provisório).
- App nativo, dois provedores de pagamento ao mesmo tempo, armazenagem cobrada por volume e rastreio por agregador pago.

### Antiobjetivos (seria fracasso mesmo funcionando)

- Comprar ou postar sem confirmação do pagamento pelo servidor, ou confirmar pagamento pela página de retorno do checkout.
- A cliente pagar mais pelos produtos depois do 1º pagamento.
- Declarar a caixa como presente ou por valor menor que o pago.
- Prova social inventada (depoimentos, números ou selos).
- Guardar CPF de quem só pediu orçamento.
- Publicar "sem troca por arrependimento" ou "política combinada na conversa" antes da decisão de um advogado [pesquisa].
- Complexidade que um dev júnior não mantenha, ou dependência nova para pouca coisa.

## 3. Restrições

Fatos da pesquisa que todo o desenho respeita:

1. **Duas cobranças são dois pagamentos independentes.** Pix não se reserva para cobrar depois. A 1ª só sai depois do orçamento, com preço e estoque confirmados [pesquisa].
2. **Só o servidor confirma pagamento.** A ordem é: webhook com assinatura verificada sobre o corpo bruto, depois consulta à API do provedor. A página de retorno nunca confirma [pesquisa].
3. **Idempotência.** Cada cobrança e cada devolução têm chave gravada antes de chamar o provedor. Os eventos do provedor são deduplicados por (provedor, event_id), e o status do pedido só avança em ordem validada. A conciliação periódica cobre webhooks perdidos: o Mercado Pago desiste depois de cerca de 8 tentativas, em uns 14 dias [pesquisa].
4. **Antes de cada pagamento,** a cliente vê:
   - o total fechado, item por item, em iene (o valor oficial);
   - a estimativa em reais, com câmbio, data e validade;
   - o IOF, quando a cobrança é internacional;
   - a estimativa do imposto na chegada.

   O aceite é gravado com data, hora e versão dos termos, e qualquer mudança de valor exige novo aceite [pesquisa].

5. **Imposto no Brasil fora do Remessa Conforme:** 60% de imposto de importação mais ICMS de 17% a 20% calculado por dentro, sobre produtos, frete e seguro. Isso dá cerca de 93% a 100% do valor declarado. A cliente paga nos Correios (Minhas Importações), por Pix ou boleto, em até 20 dias; sem isso, a caixa volta [pesquisa]. A alíquota pode mudar por ato do ministro (Lei 15.502/2026), então fica como configuração [pesquisa].
6. **Destino Brasil:** CPF com dígitos válidos e nome igual ao do CPF, obrigatórios antes do 1º pagamento. A situação cadastral na Receita é responsabilidade da cliente. Endereço e descrições vão sem acento, só em caracteres de meia largura. Os dados ficam congelados para a etiqueta, porque corrigir à mão não muda os dados eletrônicos [pesquisa].
7. **Declaração alfandegária.** Cada item leva descrição em inglês, quantidade, valor unitário real e código HS de 6 dígitos, que na prática é obrigatório para o Brasil, inclusive no EMS: sem ele, a importação pode ser negada. A declaração é sempre de venda, pelo valor real, com até 60 conteúdos por etiqueta [pesquisa].
8. **Proibidos no correio:** spray em lata, perfume, esmalte, power bank, cigarro eletrônico, itens com mais de 24% de álcool (alguns tônicos e protetores solares), remédios e colírios, alimentos, usados e falsificações. Bateria de lítio só instalada no aparelho e com aviso, porque a caixa pode não voltar [pesquisa].
9. **Frete EMS pela tabela oficial completa:** 5 zonas, faixas até 30 kg, vigente na data da postagem. A tabela de 01/02/2027 já está publicada e é mais cara para caixas pequenas; para o Brasil, até 1 kg custará ¥5.800 [pesquisa]. Hoje o site tem só 5 faixas até 3 kg e cobra até ¥1.500 a mais em algumas faixas [pesquisa; código].
10. **Etiqueta** com dados alfandegários eletrônicos, sem etiqueta à mão para mercadoria. É uma por volume e precisa ser postada até 14 dias depois de criada; o rastreio só existe depois dela. O valor segurado é informado na postagem; sem isso, a cobertura fica em ¥20.000. O My Page do Japan Post não cria etiquetas em lote, e o Ship&co tem API que gera etiqueta e rastreio [pesquisa].
11. **Outros destinos.** Para os EUA, o imposto é pago antes do envio (DDP) em toda venda. A Alemanha está bloqueada. A UE exige PID por produto e envio pelo Zonos. Destino não analisado não abre no checkout [pesquisa].
12. **Decreto 7.962/2013:**
    - quem vende, em destaque;
    - resumo do contrato com as limitações destacadas;
    - correção de erros antes de fechar;
    - confirmação imediata;
    - contrato que a cliente possa guardar;
    - atendimento eletrônico com resposta em até 5 dias;
    - cancelamento pelo mesmo canal.

    Preço à vista em destaque, com fonte de no mínimo 12 [pesquisa]. Se o provedor for a Stripe Japão, também valem o 特商法表記 e a tela de confirmação final do 特商法 [pesquisa].

13. **CDC.** Provavelmente se aplica, e cláusula de foro no Japão não protege (STJ, REsp 2.210.341). A desistência em 7 dias (art. 49) devolve tudo o que foi pago "a qualquer título", e o frete de volta é do fornecedor [pesquisa].
14. **Atendimento sem chat ao vivo** e sem indicador de "online": a conversa é assíncrona, visível só para a dona e para a admin. Os anexos têm tipo e tamanho validados e saem sem metadados, inclusive GPS [pesquisa].
15. **Avisos** gravados na mesma transação da mudança (outbox) e enviados com nova tentativa idempotente, parando antes das 24 h da Idempotency-Key do Resend. O e-mail sai de domínio próprio com SPF ou DKIM. O plano grátis do Resend tem 100 e-mails por dia e 3.000 por mês. O e-mail nunca leva link de pagamento nem pede dados [pesquisa].
16. **Segurança antes de receber dinheiro:** nível 1 do ASVS (limite de tentativas, troca de senha, senhas comuns, cookie `__Host-`, HSTS, etapas validadas no servidor). No painel: segundo fator, sessão curta e senha pedida de novo antes de mexer com dinheiro. O webhook recebe JSON, porque o CSRF do SvelteKit barra formulário sem Origin [pesquisa].
17. **Dados mínimos.** CPF e telefone só onde o destino exige, com a finalidade ao lado do campo, e CPF mascarado em telas e logs. A política de privacidade lista cada provedor com o país e o mecanismo legal (art. 33 da LGPD, art. 28 da APPI). Há canal para a titular e roteiro de incidente [pesquisa].
18. **Prova social só verificável.** Números vêm do banco, nunca digitados.
19. **Construível por um dev júnior:** um provedor de pagamento na v1, com a lógica do pedido separada do provedor; EMS como serviço único; caminho loja → casa da irmã → cliente; nenhuma integração com carrinho de lojas.

Datas para reconferir perto do lançamento:

- tarifas do EMS de 01/02/2027;
- regras de EUA e UE;
- preços do Ship&co;
- alíquota de importação e faixa de ICMS;
- IOF de 3,5%;
- preços do Resend e do provedor de pagamento.

## 4. Abordagens consideradas e escolha

Quatro desenhos foram feitos de forma independente, cada um a partir de um ponto de vista. Três juízes deram notas de 1 a 10 em 8 critérios: facilidade para a cliente, facilidade para a irmã, rapidez, eficiência, erro mínimo, segurança e confiança, esforço de construção e aderência à realidade. Médias:

| Desenho                      | Média | Ponto forte                                                             | Ponto fraco                           |
| ---------------------------- | ----- | ----------------------------------------------------------------------- | ------------------------------------- |
| A. Cliente primeiro          | 7,92  | Segurança e confiança 9,2; facilidade para a cliente 8,8; aderência 8,8 | Esforço 4,3                           |
| B. Operação da irmã primeiro | 7,74  | Facilidade para a irmã 9,0; eficiência 9,0                              | Propunha confirmar pagamento à mão    |
| D. Simplicidade primeiro     | 7,10  | Esforço 7,0                                                             | Menos proteção e mais trabalho manual |
| C. Erro mínimo primeiro      | 6,83  | Erro mínimo 9,7                                                         | Esforço 3,0, com cerca de 30 tabelas  |

Os três juízes escolheram A. Daí saíram três caminhos:

1. **Cliente primeiro, construído enxuto (escolhido).** Parte de A e mantém o contrato dele com a cliente. Corta peças com as ideias de D: 10 estados em vez de 13 e 16 tabelas novas em vez de cerca de 23. Traz as travas de C: máquina de estados na fase 0, UPDATE condicional, invariantes testadas e adaptador de pagamento falso. Traz a camada de operação de B: orçamento em lote, modo loja, "Desfazer" e "Chegou pacote". Ganha a melhor combinação de confiança, facilidade e erro mínimo. Custa ser o maior dos três, mas a fase 0 e o adaptador falso deixam o trabalho andar sem esperar a decisão de quem recebe o dinheiro.
2. **Ponte manual de pagamento.** Mesmo modelo, mas a fase 1 entra no ar sem provedor: a irmã confere o Pix no extrato e confirma no painel. Ganha semanas ou meses de uso real antes da decisão do contador. Perde confiança (não há checkout conhecido), traz risco de confirmar o pagamento errado, faz as devoluções à mão e contraria a restrição 2. Além disso, a chave Pix decide, na prática, quem aparece como vendedora.
3. **Enxuto ao máximo.** 8 estados e cerca de 12 tabelas novas. Ganha entrega mais rápida. Perde a minimização da LGPD (guarda o CPF de quem não compra) e a devolução rápida do que faltou, e dá mais trabalho manual à irmã.

**Escolha:** caminho 1. O usuário delegou ("Qual vc achar melhor"). É o único que segue todas as restrições, inclusive só comprar depois da confirmação pelo servidor, e foi o vencedor nas três avaliações. Os caminhos 2 e 3 continuam compatíveis: a ponte manual é um adaptador atrás da mesma interface (seção 9.7), e o enxuto é um subconjunto. Usar a ponte exige acordo explícito do usuário e da irmã, por prazo definido (provisório 3).

## 5. Visão geral

Um só modelo serve aos três serviços. O pedido é de uma cliente, para um endereço, e tem linhas de três origens (`order_items.kind`):

| Origem                       | Fase                 | Quem compra | O que muda                                                             |
| ---------------------------- | -------------------- | ----------- | ---------------------------------------------------------------------- |
| `catalog` (vitrine e kits)   | 1                    | Irmã        | O orçamento já vem preenchido pelo catálogo                            |
| `link` (link ou foto)        | 2                    | Irmã        | A irmã preenche loja, preço, peso, categoria e checklist de restrições |
| `forward` (redirecionamento) | 3, depois do parecer | Cliente     | A cobrança 1 traz só a taxa; a cliente registra o pedido feito na loja |

Daí em diante tudo é igual: estados, linha do tempo, conversa, cobranças, caixa, declaração e etiqueta.

```text
CLIENTE   monta o pedido ─► envia ─────────────► revisa e paga a 1ª ──────────────► confere fotos ─► paga a 2ª ─► acompanha ─► recebe
                              │                     ▲        │                          ▲             ▲  │                         │
IRMÃ                          └► orça (em lote) ────┘        ├► compra (loja / online) ─┤  fecha a caixa  └► etiqueta ─► posta    │
                                                             │   chegou e conferiu ─────┘  (peso + fotos)                        │
SISTEMA                       confirma a 1ª (webhook + API) ─┘   acerto da compra = devolução do que faltou    confirma a 2ª     problemas, desistência
```

Uma caixa por pedido na v1. Um pedido só tem mais de uma caixa no reenvio de uma caixa devolvida.

## 6. Jornada da cliente

A cliente age em poucos momentos: enviar, aprovar e pagar, conferir as fotos (opcional), pagar o frete, pagar o imposto nos Correios e confirmar o recebimento. Nada depende de conversa para andar. Todas as datas aparecem no fuso dela, lido do navegador e guardado na conta.

1. **Chega e navega.** Vê a vitrine atual, com preço em ¥ e ≈ R$ (com a data da cotação) e o selo de preço de etiqueta ou de referência. Itens proibidos não aparecem. Também encontra:
   - "Como funciona", em 4 passos e com fotos reais;
   - "Quem vende";
   - o prazo honesto: 2 a 3 semanas depois da postagem, mais a alfândega;
   - o aviso do imposto na chegada.

   Se tiver dúvida, usa "Fale com a loja", a conversa geral, que exige conta.

2. **Monta o pedido.** O carrinho mostra:
   - a nota com produtos, frete interno (¥500) e taxa (¥1.500);
   - o EMS estimado pela tabela oficial completa. O peso de cada produto é o medido, quando existe, ou a faixa atual, que funciona como teto; por isso a estimativa aparece como "até ¥X". A tara vem da caixa escolhida pelo peso estimado. Não existe mais "a combinar";
   - quando a data provável de postagem cruza uma troca de tabela, as duas estimativas;
   - a explicação das duas cobranças, a faixa do imposto, o custo total estimado até a porta dela e o prazo do orçamento.

   O destino é só o Brasil; os outros aparecem como "sob consulta". Continuam os limites de 30 linhas e 20 unidades, e entra um peso estimado máximo de 25 kg ("divida em dois pedidos"; provisório). Se ela já tem um pedido aguardando orçamento, o carrinho oferece "Juntar ao pedido K7Q2".

3. **Conta**, só na primeira vez: nome, e-mail e senha, sem sair do fluxo. Um código de 6 dígitos vai por e-mail, e a confirmação só é exigida antes de pagar. Antes de confirmar o e-mail, ele só recebe o código.
4. **Envia o pedido.** Vê o resumo, a observação, o Instagram (opcional) e o aceite com a versão dos termos. Ainda não informa CPF nem endereço: custos e regras vêm antes dos dados [pesquisa]. A confirmação "Recebemos o pedido K7Q2, orçamento até ⟨data local⟩" aparece na tela e vai por e-mail assim que o e-mail estiver confirmado.
5. **Espera o orçamento.** No topo, o "Próximo passo: a loja confere preços e estoque até ⟨hora local⟩". Embaixo, a linha do tempo e a conversa do pedido. Ela pode desistir com um toque.
6. **Revisa o orçamento** (passo 1 de 2). Vê:
   - a nota final, com o que mudou desde a estimativa destacado;
   - a 1ª cobrança em ¥, os reais com cotação, data e validade, e o IOF se a cobrança for internacional;
   - a estimativa da 2ª cobrança, a faixa do imposto e o custo total até a porta;
   - o bloco "Se algo mudar na loja", com padrões já marcados (seção 9.2): o que fazer se faltar item, a tolerância de preço e a frase "você nunca paga mais pelos produtos depois deste pagamento";
   - as regras em destaque: cancelamento, imposto não pago, caixa devolvida e itens restritos.

   Orçamento vencido mostra "Atualizar orçamento".

7. **Entrega e pagamento** (passo 2 de 2).
   - Se faltar, digita o código de confirmação do e-mail.
   - Informa endereço salvo ou novo, nome como no CPF e CPF (só para o Brasil), com a finalidade ao lado de cada campo, e confere a prévia "Assim vai na etiqueta", sem acento.
   - Paga por Pix ou cartão no checkout hospedado do provedor. "Gerar novo Pix" funciona dentro da validade, e "Já paguei, verificar agora" consulta o provedor.
   - A tela mostra "Pagamento em confirmação" até o servidor confirmar.
8. **Compra no Japão.** Ela não precisa fazer nada. Acompanha cada item: "comprado na Don Quijote", "pedido na Amazon, chega por volta de ⟨data⟩", "procurando até ⟨data⟩" ou "faltou: R$ Y voltam para o seu Pix ou cartão".
   - Enquanto nada foi comprado, pode usar "Cancelar e receber tudo de volta" e "Tirar este item".
   - Depois, há "Quero desistir", que abre uma ocorrência (seção 13.3).
   - Recebe um e-mail quando todas as compras têm resultado, e a devolução sai nesse momento.
9. **Confere as fotos** (opcional). A cada conferência, vê a foto dos itens dela no saquinho com o código do pedido. Tem 24 h para apontar problema (provisório): "Está tudo certo" encerra a janela, e "Apontar problema" pede foto e texto. Se não fizer nada, vale como conferido.
10. **Paga a 2ª cobrança.** Vê:
    - as fotos da caixa aberta e da caixa fechada na balança, o peso e a linha da tabela usada ("EMS zona 5, até 1,5 kg: ¥6.600, vigente em ⟨data⟩");
    - o seguro, a prévia da declaração e o imposto recalculado com o EMS exato.

    Ainda pode corrigir o endereço dentro do país. Pode "Contestar o peso", o que pede nova pesagem antes de pagar. Se a validade vencer, "Gerar nova cobrança do frete" refaz o valor pela tabela do dia, sem nova pesagem.

11. **Postagem, rastreio e imposto.**
    - Recebe o rastreio, com os links do Japan Post e dos Correios, e a janela prevista de chegada.
    - Recebe o guia do imposto: Minhas Importações, Pix ou boleto, 20 dias, revisão pedida uma só vez e antes de gerar a guia, e alerta contra golpe.
    - Pode baixar o contrato aceito, as duas notas e o comprovante da caixa (página de impressão).
    - Recebe um lembrete no 10º dia. Depois de 30 dias sem entrega, aparece "Minha caixa não chegou".
12. **Entrega e depois.**
    - "Recebi minha caixa" e "Reportar problema", com fotos, em até 7 dias (provisório).
    - "Quero desistir", visível por 7 dias a partir da entrega (seção 13.3).
    - O prazo do site não limita direitos legais [pesquisa]. Passado o prazo sem problema aberto, o pedido aparece como "Concluído".

**Exceção: caixa devolvida ao Japão.** A cliente vê o motivo e as opções da política aceita no 1º pagamento: reenviar com novo frete, ou receber o reembolso conforme a política. Também vê o prazo para escolher e o padrão que vale se ela não escolher. Antes do reenvio, ainda pode corrigir o endereço.

**Sempre disponíveis:**

- **Minha conta:** pedidos, endereços salvos, CPF mascarado, conversa geral, "Meus dados" (baixar, corrigir, excluir), aparelhos conectados e troca de senha.
- **Aviso contra golpe** na conversa e no pedido: "a loja nunca pede pagamento por mensagem, Pix avulso ou link fora de ⟨domínio⟩".
- **Faixa de e-mail com problema:** se os e-mails dela estiverem voltando, o site avisa para conferir o endereço.

## 7. Jornada da irmã

O painel é pensado para o celular: uma coluna, navegação inferior **Agora | Compras | Chegou | Caixas | Conversas** e o botão flutuante **Chegou pacote**. O login pede senha e TOTP.

1. **Fila "Agora".** Cartões por ação, ordenados pelo prazo mais próximo, cada um com a contagem e um botão principal:
   - Responder;
   - Orçar ("Enviar os N orçamentos");
   - Comprar, por loja;
   - Chegou e conferir;
   - Fechar caixas;
   - Etiquetar e postar, com a contagem dos 14 dias e o cartão "Postar antes da troca de tabela", que só aparece quando há uma tabela futura cadastrada;
   - Problemas (seção 16);
   - Aguardando a cliente, recolhido, com "não abriu o pedido há N dias".
2. **Orçar em lote.** Os orçamentos da vitrine vêm preenchidos pelo catálogo. Só vêm marcadas as linhas de risco: preço de referência, preço conferido há muitos dias ou aviso de restrição. Ela ajusta o que mudou e envia o lote. Se o câmbio estiver vencido, o botão trava. Preço conferido atualiza o produto (`priceCheckedAt`).
3. **Responder.** Mensagens fora do prazo primeiro, com o horário local da cliente. Há respostas prontas editáveis e notas internas, que nunca chegam à cliente. Se uma mensagem dela tiver chave Pix ou link externo, o painel alerta antes de enviar.
4. **Comprar na loja física (modo loja).** A lista daquela loja junta todos os pedidos pagos, por exemplo "Hada Labo ×3: K7Q2 (2), M4P9 (1)". Cada produto traz foto, o teto "pode pagar até ¥X" e o selo "tudo ou nada", quando houver. A tela usa letra grande e alvos de 44 px, e fica acesa pela Wake Lock quando o navegador permite.

   | Toque                  | Efeito                                            |
   | ---------------------- | ------------------------------------------------- |
   | Peguei                 | O preço orçado já vem preenchido                  |
   | Preço diferente        | Abre o teclado numérico                           |
   | Peguei menos           | Registra a quantidade parcial                     |
   | Não achei nesta visita | A linha continua a comprar                        |
   | Desistir de procurar   | A linha vira falta                                |
   | Comprar e absorver     | Para preço acima do teto: a loja paga a diferença |

   Erro de toque se corrige com "Desfazer" em até 10 s. "Concluir visita" pede o total do recibo, com foto opcional; se a soma não bater, pede para conferir as linhas.

5. **Comprar online.** A lista vem por loja, com "Abrir na loja". "Vou comprar agora" grava o início da compra, o que encerra o cancelamento por botão da cliente, e pode ser desfeito se ela não comprar. Depois, "Registrar compra" pede:
   - o número do pedido na loja, com o botão "Colar". O número é único por loja;
   - o total, já somado;
   - a previsão de chegada.
6. **Chegou pacote.** Ela filtra as compras esperadas pelos 4 últimos dígitos do número da loja, e a lista de itens já vem marcada. Ajusta a quantidade se veio parcial, separa por pedido em saquinhos com o código, tira 1 foto por pedido, sem a etiqueta de endereço, e toca "Tudo certo" ou "Problema". Pacote que não casa com nada vira "pacote sem dono". O que veio da loja física passa pela mesma conferência em casa.
7. **Fechar a caixa.** As caixas prontas são as que não têm janela de fotos nem ocorrência aberta. Ela:
   - escolhe o tamanho cadastrado (P, M ou G);
   - digita o peso em gramas;
   - fotografa a caixa aberta e a fechada na balança;
   - toca "Fechar caixa e cobrar frete".

   O sistema calcula EMS, seguro e declaração e valida 30 kg, 1,5 m e 3 m. Pede confirmação se o peso passar do estimado em mais de 20%, ou se ficar abaixo de 20% dele, o que indica um provável erro de digitação. Como a estimativa por faixa é um teto, um peso bem menor é normal. "Retirar item" tira da caixa um item proibido ou avariado (seção 10.3).

8. **Fazer a etiqueta (fase 1).** A ficha segue a ordem dos campos do My Page, com "Copiar" em cada um: nome e endereço sem acento, CPF (inteiro só ao tocar, com o acesso registrado), conteúdos em inglês com HS, quantidade e valor, peso e valor segurado. Ela também mostra a pré-checagem e avisa quando é preciso usar o PC para o código 2D: 3 ou mais itens, seguro, ou valor acima de ¥200.000 [pesquisa]. A irmã registra a data da etiqueta e o rastreio.
9. **Postar.** Ela toca "Postei" e declara o valor segurado no balcão.
10. **Exceções.** Cada cartão de "Problemas" já vem com a ação sugerida. Toda devolução e toda mudança de taxa, câmbio ou tabela pedem a senha de novo, se a última autenticação tiver mais de 15 minutos.
11. **Configurações (raras).** Taxa, frete interno, tolerância, prazos publicados, validades, janela de fotos, câmbio com validade, tabelas e tarifas com vigência, destinos, lojas, tamanhos de caixa e **pausa** (seção 14.3).

## 8. Estados e transições

### 8.1 Estados do pedido (10)

Os 5 códigos atuais continuam com o mesmo sentido, e entram mais 5. "Vencido" e "Concluído" não são estados: são atributos derivados.

| Código                             | Rótulo                             | Dona                          | Significado e prazo                                                                                                                                                   |
| ---------------------------------- | ---------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `received` (atual)                 | Aguardando orçamento               | Irmã                          | Ela confere preço, estoque conhecido, restrições e dados alfandegários. Prazo publicado de orçamento (sugestão: 24 h; provisório).                                    |
| `quoted` (atual)                   | Orçamento pronto                   | Cliente                       | Valores congelados na cobrança 1, que tem validade (72 h; provisório). Vencido não entra na fila da irmã; 30 dias depois do vencimento, o pedido é cancelado sozinho. |
| `paid` (atual)                     | Pago: comprando e recebendo        | Irmã                          | Cada linha anda sozinha. Dois marcos: `purchaseStartedAt`, que encerra o cancelamento por botão, e `settledAt`, o acerto da compra.                                   |
| `packing` (novo)                   | Tudo no Japão: conferência e caixa | Irmã                          | Entra sozinho quando todas as linhas estão resolvidas. A caixa só fecha sem janela de fotos e sem ocorrência aberta.                                                  |
| `awaiting_shipping_payment` (novo) | Caixa pesada, falta o frete        | Cliente                       | Cobrança 2 aberta (7 dias, nunca menos de 3; provisório).                                                                                                             |
| `ready_to_ship` (novo)             | Frete pago                         | Irmã                          | Endereço e declaração congelados. O registro da etiqueta é um passo dentro deste estado.                                                                              |
| `shipped` (atual)                  | Postada                            | Correio e alfândega           | Rastreio único, data de postagem e valor segurado. Alerta interno aos 30 dias sem entrega.                                                                            |
| `delivered` (novo)                 | Entregue                           | Cliente                       | Marcado pela cliente ("Recebi") ou pela irmã, conferindo o rastreio.                                                                                                  |
| `returned` (novo)                  | Caixa voltou ao Japão              | Cliente escolhe, irmã executa | O motivo é obrigatório: imposto não pago, endereço, recusa ou raio X.                                                                                                 |
| `cancelled` (atual)                | Cancelado                          | —                             | Final, sempre com motivo e com quem cancelou. Se houve pagamento, tem a devolução correspondente.                                                                     |

### 8.2 Ciclos que andam ao lado

**Linha** (`order_items`). As quantidades vêm das compras e das conferências, e uma função pura deriva o andamento: `pending` → `to_buy` → `in_hand` (loja física) ou `ordered` (online) → `checked`, além de `unavailable` e `cancelled`. As quantidades são:

- `quantity`: pedida;
- `boughtQty`: comprada, soma de `purchase_items`;
- `unavailableQty`: em falta, sem compra;
- `receivedQty`: recebida, soma de `purchase_items`;
- `checkedQty`: conferida com foto;
- `lostQty`: perdida depois da compra, com o motivo no evento (não chegou, avaria, errado, retirado ou proibido).

Regras:

- sempre: `boughtQty + unavailableQty ≤ quantity` e `lostQty ≤ boughtQty − checkedQty`;
- resultado de compra completo: `boughtQty + unavailableQty = quantity`;
- linha resolvida: `checkedQty + lostQty + unavailableQty = quantity`.

**Cobrança** (`charges`): `open` → `paid` → `partially_refunded` → `refunded`, ou `open` → `void` (orçamento renovado, caixa reaberta ou pedido cancelado). Os tipos são `purchase` (a 1ª) e `shipping` (uma por caixa).

**Tentativa** (`payment_attempts`): `created` (chave gravada, provedor ainda não chamado) → `pending` → `paid`, `expired` ou `failed`. Só uma tentativa paga vale por cobrança.

**Devolução** (`refunds`): `pending` → `succeeded` ou `failed`. A que falha volta para a fila com nova tentativa pela mesma chave.

**Ocorrência** (`issues`): `open` → `waiting_customer` (com opções, opção padrão e prazo) → `resolved`. Não muda o estado do pedido. Enquanto estiver aberta, impede fechar a caixa (se estiver ligada a uma linha) e impede o "Concluído".

**Caixa** (`shipments`): não tem máquina própria, só datas. A fonte única do andamento é o estado do pedido.

### 8.3 Regras gerais de transição

- Só valem as ações do mapa único em `src/lib/order-status.ts`: estados, rótulos, dona, texto do "Próximo passo", tarefa da irmã e ações permitidas. O mesmo mapa serve ao servidor e às telas.
- Toda mudança é `UPDATE … WHERE status = :esperado AND version = :lida`, seguida de `version + 1`. O evento na linha do tempo e o aviso na outbox entram na mesma transação.
- Toque duplo e aba velha recebem "já registrado". Toques do painel levam um identificador gerado no aparelho (`clientActionId`, único).
- Passagens automáticas rodam no ciclo de tarefas, nunca dentro do toque e sempre depois do prazo do "Desfazer".
- Correção é um evento novo com motivo; nunca se edita um evento.

### 8.4 Transições

| De → para                                                | Gatilho                                                                                                             | Condição                                                                                                                                                                                                                                                                                                                                            | Quem                                       |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| carrinho → `received`                                    | "Enviar pedido"                                                                                                     | Conta logada (o e-mail pode estar sem confirmação). Itens ativos e permitidos para o destino, destino aberto, valores recalculados no servidor. No máximo 3 pedidos aguardando orçamento por conta (provisório). Aceite gravado com a versão dos termos.                                                                                            | Cliente                                    |
| `received` → `received`                                  | "Juntar ao pedido" (carrinho) ou "Juntar pedidos" (painel)                                                          | Pedidos não pagos, da mesma cliente e com o mesmo destino. As linhas passam para um pedido, e o outro é cancelado com o motivo "juntado a ⟨código⟩".                                                                                                                                                                                                | Cliente ou irmã                            |
| `received` → `quoted`                                    | "Enviar orçamento" (um pedido ou em lote)                                                                           | Toda linha tem preço, loja, peso, HS de 6 dígitos e descrição em inglês em ASCII, ou foi marcada indisponível. Pelo menos uma linha disponível. Câmbio dentro da validade. Cria a cobrança 1 com os valores congelados (detalhe por linha e hash) e a validade.                                                                                     | Irmã                                       |
| `received` → `cancelled`                                 | "Recusar pedido" ou "Desistir"                                                                                      | Nada pago.                                                                                                                                                                                                                                                                                                                                          | Irmã ou cliente                            |
| `quoted` → `quoted` (nova versão)                        | "Atualizar orçamento" com o orçamento vencido                                                                       | Nada pago, conferido no provedor. Até 30 dias depois do vencimento. Só linhas da vitrine com preço de etiqueta igual ao orçado e conferido há até N dias (sugestão: 14; provisório). A cobrança antiga é anulada e sai outra, com o câmbio novo.                                                                                                    | Cliente; o sistema executa                 |
| `quoted` → `received`                                    | "Atualizar" sem renovação automática, ou "Refazer orçamento"                                                        | Nada pago. A cobrança aberta é anulada depois de consultar o provedor.                                                                                                                                                                                                                                                                              | Cliente ou irmã                            |
| `quoted` → `paid`                                        | Webhook assinado + consulta à API                                                                                   | Tentativa da cobrança 1 aberta, com valor, moeda e referência iguais, e evento novo. O aceite fica gravado na cobrança. Endereço e CPF ficam congelados no pedido, e as linhas passam a `to_buy`.                                                                                                                                                   | Sistema                                    |
| `quoted` → `cancelled`                                   | "Desistir", ou 30 dias de orçamento vencido                                                                         | Nada pago, conferido no provedor.                                                                                                                                                                                                                                                                                                                   | Cliente, irmã ou sistema                   |
| `paid` (marco: compra iniciada)                          | Primeiro "Peguei", "Vou comprar agora" ou "Registrar compra"                                                        | No pedido "tudo ou nada", "Tem tudo?" confirmado antes. Grava `purchaseStartedAt`.                                                                                                                                                                                                                                                                  | Irmã                                       |
| `paid` → `cancelled`                                     | "Cancelar e receber tudo de volta"                                                                                  | `WHERE purchase_started_at IS NULL`: ganha quem gravar primeiro. Devolução integral da cobrança 1.                                                                                                                                                                                                                                                  | Cliente ou irmã                            |
| `paid` (linha retirada)                                  | "Tirar este item"                                                                                                   | Compra não iniciada. Devolução parcial pela regra de arredondamento.                                                                                                                                                                                                                                                                                | Cliente                                    |
| `paid` (marco: acerto)                                   | A última linha recebe resultado de compra                                                                           | Depois de "Concluir visita" e do prazo do "Desfazer". Cria a devolução pela fórmula da seção 9.3, numa operação com chave natural.                                                                                                                                                                                                                  | Sistema                                    |
| `paid` → `cancelled`                                     | Nada pôde ser comprado, ou o "tudo ou nada" falhou                                                                  | Devolução integral, inclusive taxa e frete interno (provisório). O que já foi comprado fica com a loja.                                                                                                                                                                                                                                             | Sistema                                    |
| `paid` → `packing`                                       | Automático                                                                                                          | Todas as linhas resolvidas, acerto feito e pelo menos uma unidade conferida.                                                                                                                                                                                                                                                                        | Sistema                                    |
| `packing` → `awaiting_shipping_payment`                  | "Fechar caixa e cobrar frete"                                                                                       | Nenhuma janela de fotos nem ocorrência aberta. Peso entre 0 e 30 kg, com foto na balança; tamanho dentro de 1,5 m e 3 m; peso acima de 1,2 vez ou abaixo de 0,2 vez o estimado pede confirmação. Para o Brasil, CPF válido e nome. Declaração com até 60 itens, HS e inglês em todos, e soma igual à da invariante I4. Cria a caixa e a cobrança 2. | Irmã                                       |
| `awaiting_shipping_payment` → mesmo estado (nova versão) | "Gerar nova cobrança do frete"                                                                                      | Cobrança vencida e não paga (consulta ao provedor). Mesmo peso, tabela da data nova e novo aceite.                                                                                                                                                                                                                                                  | Cliente                                    |
| `awaiting_shipping_payment` → `packing`                  | "Reabrir caixa" ou "Contestar o peso" aceita                                                                        | Cobrança 2 não paga, que é anulada.                                                                                                                                                                                                                                                                                                                 | Irmã (a pedido da cliente, na contestação) |
| `awaiting_shipping_payment` → `ready_to_ship`            | Webhook + API da cobrança 2                                                                                         | As mesmas regras da cobrança 1. Endereço e declaração congelados.                                                                                                                                                                                                                                                                                   | Sistema                                    |
| `ready_to_ship` → `shipped`                              | "Postei"                                                                                                            | Etiqueta registrada há no máximo 14 dias, com rastreio de 13 caracteres, no formato e único no sistema. Valor segurado e data informados.                                                                                                                                                                                                           | Irmã                                       |
| `shipped` → `delivered`                                  | "Recebi" ou "Marcar entregue"                                                                                       | —                                                                                                                                                                                                                                                                                                                                                   | Cliente ou irmã                            |
| `shipped` → `returned`                                   | "Caixa voltou ao Japão"                                                                                             | Motivo obrigatório. Abre uma ocorrência com as opções reenviar ou reembolso, a opção padrão e o prazo.                                                                                                                                                                                                                                              | Irmã                                       |
| `shipped` → `cancelled`                                  | Ocorrência "extravio" resolvida com reembolso                                                                       | Investigação aberta e registrada. Reembolso antes da indenização do correio (provisório).                                                                                                                                                                                                                                                           | Irmã                                       |
| `returned` → `awaiting_shipping_payment`                 | A cliente escolhe "Reenviar" (causa dela)                                                                           | Nova caixa com o mesmo conteúdo, endereço corrigível e frete pela tabela da nova data.                                                                                                                                                                                                                                                              | Cliente escolhe, irmã executa              |
| `returned` → `ready_to_ship`                             | Reenvio por culpa da loja (item da vitrine, erro de declaração, raio X por item da loja)                            | Sem cobrança. A loja paga o novo EMS.                                                                                                                                                                                                                                                                                                               | Irmã                                       |
| `returned` → `cancelled`                                 | A cliente escolhe o reembolso, ou vence o prazo                                                                     | Reembolso pela política aceita no 1º pagamento (provisório). Caixa com lítio pode não voltar [pesquisa].                                                                                                                                                                                                                                            | Irmã ou sistema                            |
| `delivered` → "Concluído" (derivado)                     | Fim do prazo de reclamação                                                                                          | Nenhuma ocorrência aberta. "Quero desistir" e "Reportar defeito" continuam disponíveis nos prazos legais.                                                                                                                                                                                                                                           | —                                          |
| Ações sobre a linha                                      | "Peguei", "Peguei menos", "Registrar compra", "Desistir de procurar", "Chegou pacote", "Tudo certo", "Retirar item" | O pedido está em `paid` ou `packing`. Preço até o teto, ou "Comprar e absorver". Unidades distribuídas pela ordem de pagamento (provisório). Atualização condicional das quantidades (regras da seção 8.2).                                                                                                                                         | Irmã; o sistema aplica as regras           |
| Cancelar com reembolso (de `paid` até `ready_to_ship`)   | "Cancelar com reembolso"                                                                                            | Pela política (provisória). Valor e motivo obrigatórios, e senha de novo. Uma cobrança 2 aberta é anulada.                                                                                                                                                                                                                                          | Irmã                                       |

## 9. Dinheiro

### 9.1 Princípios

- São duas cobranças independentes por pedido. A cobrança (`charges`) é o valor aceito e congelado. Cada QR de Pix ou sessão de checkout é uma tentativa (`payment_attempts`). Uma cobrança aceita várias tentativas, mas só uma pode ser paga; se duas forem pagas, ou se for paga uma cobrança anulada, a sobra é devolvida sozinha.
- O iene é o valor oficial. Os reais são estimativa com data, salvo quando o provedor cobra em reais.
- **A cliente nunca paga mais pelos produtos depois do 1º pagamento.** Não existe 3ª cobrança, nem ajuste de produto dentro do frete (provisório 8).
- Dinheiro é sempre inteiro: ienes e centavos. Não se usa ponto flutuante [código: o padrão atual].

### 9.2 Cobrança 1 (depois do orçamento)

- **Produtos:** preço confirmado × quantidade.
- **Frete interno:** ¥500 por pedido na vitrine. No pedido por link, o frete real de cada loja (provisório 13).
- **Taxa de serviço:** ¥1.500 por pedido, mantida quando pedidos são juntados.
- **Margem opcional por linha** (desligada por padrão; provisório 8): por exemplo "+10% nos itens de preço de referência". É paga antes e devolvida pelo próprio acerto se não for usada.

Regras de exceção, escolhidas uma vez no passo 1, com padrões marcados (provisório 8 a 10):

- **Se faltar item:** "compre o resto e devolva o valor do que faltou" (padrão), ou "tudo ou nada". Na v1, o "tudo ou nada" só aparece em pedidos de uma loja, e a irmã confirma "Tem tudo?" antes do primeiro "Peguei".
- **Preço maior:** até a tolerância (sugestão: 5%, como a Buyee [pesquisa]), a loja absorve. Acima dela, o item não é comprado e o valor volta, salvo se a irmã escolher "Comprar e absorver". O teto da linha (`maxUnitPriceJpy`) é o orçado × (1 + tolerância), arredondado para baixo e congelado. Preço menor volta sozinho no acerto.
- **Substituto:** só aparece se a irmã ativar, e apenas como "o mesmo produto em outra versão, pelo mesmo preço ou menos".

O aceite é gravado na própria cobrança: data, hora, IP, navegador, versão dos termos, hash dos valores e as regras. A validade é de 72 h (provisório 15).

### 9.3 Acerto da compra e devoluções de linha

Quando todas as linhas têm resultado de compra, o ciclo de tarefas calcula a devolução, sem digitação:

```text
acerto = Σ unavailableQty × cobradoUnit
       + Σ boughtQty × max(0, cobradoUnit − pagoUnit)
```

`cobradoUnit` é o preço orçado, mais a margem, se houver. Uma unidade perdida depois do acerto gera uma devolução extra de `min(cobradoUnit, pagoUnit)` nas linhas `catalog` e `link`, e zero nas linhas `forward` (invariante I5). Se nada foi comprado, ou se o "tudo ou nada" falhou, a devolução é integral, inclusive taxa e frete interno (provisório). As devoluções voltam pelo mesmo meio do pagamento, e crédito na conta fica fora da v1 [pesquisa].

### 9.4 Arredondamento e câmbio

- **Uma regra só para o câmbio:** na cobrança em reais, `amountMinor` fica congelado durante toda a validade. A trava de câmbio (`fxValidUntil`) só vale para criar a cobrança, e câmbio novo nunca altera cobrança aberta. A validade da cobrança 1 não passa da validade do câmbio, a menos que a irmã aceite o risco (provisório 15).
- **Devolução em reais:** `centavos = floor(¥ devolvidos × centavos cobrados ÷ ¥ cobrados)`. O cancelamento total devolve exatamente o que restar, de modo que a soma das devoluções nunca passa do pago.
- **Stripe Japão** (cobrança em iene): os reais vêm do checkout, com conversão e IOF [pesquisa]. O site diz isso e não promete a cotação dele.

### 9.5 Cobrança 2 (depois de pesar)

- **EMS** da tabela oficial vigente na data prevista de postagem: a atual e a de 01/02/2027, já cadastradas.
- **Seguro**, quando o valor declarado passar de ¥20.000: ¥50 por ¥20.000, ou ¥60 a partir de 01/02/2027 [pesquisa]. O arredondamento da fração ainda precisa ser conferido.
- É uma função pura de peso, zona, data e valor segurado.
- **Validade:** 7 dias, nunca menos de 3 (provisório 16), com lembretes no 2º e no 5º dia. Quem paga dentro da validade tem o preço garantido: se a postagem cruzar uma troca de tabela, a loja absorve a diferença.
- **Contestar o peso** (antes de pagar): a irmã reabre a caixa, e a cobrança é anulada e refeita. Depois de pago, diferença de peso fica com a loja (provisório 17).
- **Caixa parada:** depois de N dias sem o frete pago (sugestão: 30, contados do fechamento), abre-se a ocorrência "caixa parada", com as opções "pagar o frete" e "cancelar com a devolução da política". Há opção padrão, prazo e e-mails 7 dias antes e no vencimento (provisório 16).
- Quando os EUA abrirem, o imposto pago antes do envio e a taxa do provedor entram aqui [pesquisa].

### 9.6 Imposto na chegada (Brasil)

O site só estima, não cobra:

```text
imposto ≈ base × (0,6 + ICMS) ÷ (1 − ICMS)
```

Isso dá cerca de 92,8% com ICMS de 17% e 100% com 20% [pesquisa]. A estimativa aparece como faixa em reais:

- **piso:** produtos + EMS + seguro, com ICMS de 17%;
- **teto:** soma também a taxa e o frete interno, com ICMS de 20%. Se esses dois entram no valor aduaneiro, o contador ou despachante confirma (provisório 20).

A taxa de despacho aparece como "definida pelos Correios". As alíquotas ficam em `tariffs`, com vigência e data de conferência, e a estimativa é recalculada na cobrança 2.

### 9.7 Provedor de pagamento

- Um só provedor na v1, atrás de `PaymentProvider`, com as operações criar tentativa, verificar webhook, consultar pagamento e devolver.
- Há três adaptadores:
  - o real;
  - `fake`, para desenvolvimento e testes, recusado em produção;
  - `manual`, só se a ponte manual for escolhida.
- O provedor depende de quem recebe o dinheiro (provisório 2) [pesquisa]:
  - **Mercado Pago:** cobra em reais, aceita Pix e cartão, tem webhook com HMAC e devolução parcial em até 180 dias;
  - **Stripe Japão:** cobra em iene, com Adaptive Pricing só no Checkout ou em Payment Links, e não tem Pix.
- Para o Pix do Mercado Pago, o CPF de quem paga é coletado no checkout hospedado, não no site (provisório).
- **Ordem da confirmação:**
  1. assinatura do webhook sobre o corpo bruto;
  2. `UNIQUE(provider, eventId)`;
  3. consulta à API;
  4. só então, a transição.
- **Conciliação:** a cada 10 minutos para tentativas e devoluções pendentes, e uma vez por dia contra a lista do provedor. O painel avisa se ela parar (`lastReconciledAt`).
- **Chaves naturais:** toda operação automática tem chave única derivada da causa. Em `refunds`, `UNIQUE(reason, scope)`, com o escopo assim:
  - `attemptId`, para pagamento em dobro;
  - `orderId`, para o acerto;
  - `orderItemId` + sequência, para unidade perdida;
  - `issueId`, para ocorrências.

  A Idempotency-Key enviada ao provedor é essa mesma chave. A devolução da sobra nasce na mesma transação do UPDATE condicional da tentativa. Assim, webhook e conciliação processando o mesmo pagamento geram uma devolução só, e isso tem teste.

- **Ciclo de tarefas:** uma linha de concessão no banco (`job_lease`: `UPDATE … SET owner, until WHERE until < agora`) impede rodar duas vezes ao mesmo tempo.
- **Devolução que falha** (por exemplo, sem saldo no Mercado Pago [pesquisa]): a cliente vê "em processamento", a devolução volta para a fila com nova tentativa pela mesma chave e a irmã recebe alerta. O Pix manual com comprovante é o último recurso, e fica registrado.
- **Prazo de devolução do provedor:** cada cobrança guarda o prazo-limite (no Mercado Pago, pagamento + 180 dias), com alerta 30 dias antes.

### 9.8 Contestação (chargeback no cartão ou MED no Pix)

O evento de disputa do provedor abre a ocorrência "contestação", ligada à cobrança e com o prazo de resposta do provedor. Enquanto ela estiver aberta:

- ficam bloqueados as devoluções automáticas e o cancelamento por botão daquela cobrança;
- as linhas saem da lista de compras, se a compra não começou;
- o cartão "Problemas" mostra o pacote de provas pronto: aceite com IP, fotos, declaração, rastreio e entrega.

O nome que aparece na fatura deve ser reconhecível [pesquisa]. O resumo do painel desconta as contestações perdidas.

### 9.9 Invariantes (funções puras, com teste e checagem na transição)

- **I1:** a tentativa só é criada se o total recalculado no servidor bater com o da cobrança aceita.
- **I2:** `refundedMinor + disputedMinor + nova devolução ≤ paidMinor`. É verificada por UPDATE condicional na própria cobrança, antes de chamar o provedor, para que duas devoluções simultâneas não passem juntas.
- **I3:** a devolução do acerto segue a fórmula da seção 9.3.
- **I4:** a soma declarada à alfândega é igual à soma, por unidade enviada, de `min(cobradoUnit, pagoUnit)`, sempre como venda. No redirecionamento, vale o valor do comprovante da cliente.
- **I5:** a devolução de unidade perdida é `min(cobradoUnit, pagoUnit)` em `catalog` e `link`, e zero em `forward`.

O resumo do painel soma cobranças pagas menos devoluções feitas e contestações perdidas, separado por moeda. Nunca soma estimativas, ao contrário do que `dashboard.ts` faz hoje [código].

## 10. Compras, chegada e conferência

### 10.1 Lojas e lista de compras

`stores` guarda nome, tipo (`physical` ou `online`), domínios, `deliversAbroad` (`unknown` ou `jp_only`), `integration` (`manual`) e observações. A lista de compras junta as linhas `to_buy` de todos os pedidos pagos, agrupadas por loja, na ordem das categorias. Na falta de unidades, elas são distribuídas pela ordem de pagamento, do pedido mais antigo para o mais novo, regra que fica escrita nos termos (provisório 11).

### 10.2 Registro das compras

- **Loja física:** a visita vira um `purchase` (`channel = in_store`). Cada toque de 10.1 é idempotente e condicional, e "Desfazer" grava um evento de correção. "Concluir visita" pede o total do recibo; a foto é opcional e ajuda a contabilidade japonesa, que guarda livros por 7 anos [pesquisa].
- **Loja online:** "Vou comprar agora" e depois "Registrar compra", com `UNIQUE(storeId, storeOrderNumber)`. Uma compra pode atender vários pedidos, e uma linha pode estar em mais de uma compra (`purchase_items`).
- **Sobras:** unidade comprada que sobrou, por cancelamento ou por chegar depois da devolução, entra num contador por produto. "Usar do estoque" grava a unidade com o custo da compra original, nunca zero, para não gerar devolução indevida.
- **Prazo de compra:** quando vence `purchaseLeadDays`, a linha não vira falta sozinha; vai para "Problemas" e a irmã decide.
- **Dinheiro para comprar:** o padrão é comprar logo depois da confirmação. Se a irmã preferir esperar o repasse, o prazo exibido aumenta por configuração (provisório 12). O site hoje promete "sem adiantar do meu bolso" [código].

### 10.3 Chegada, conferência e perdas

- "Chegou pacote" (seção 7, passo 6) registra `receivedQty`. A conferência com foto registra `checkedQty` e abre a janela de 24 h da cliente para aquelas linhas.
- **Compra online atrasada:** 5 dias úteis depois da previsão (provisório), abre-se sozinha a ocorrência "compra atrasada" (`waiting_customer`), com duas opções:
  - "esperar até ⟨nova data⟩";
  - "enviar sem ele e receber R$ Y", o que torna a unidade perdida.

  O padrão é esperar até um limite e depois enviar sem o item. Em paralelo, a irmã pede reembolso ou reenvio à loja.

- **Item errado** (variante trocada): ocorrência com três opções:
  - "trocar": a linha volta a `ordered`, e a reposição entra como nova compra;
  - "devolver o valor": a unidade vira perdida;
  - "aceitar assim": só com o aceite da cliente e sem custo.

  O padrão é devolver o valor, com 48 h para a cliente responder (provisório). A troca com a loja é custo da loja.

- **Avaria, proibido ou raio X:** "Retirar item" marca a unidade como perdida e devolve `min(cobradoUnit, pagoUnit)`. Ao inativar um produto por restrição, o painel lista os pedidos em andamento que o contêm e abre uma ocorrência em cada um, de preferência antes da compra.
- **Pacote sem dono:** ocorrência com foto, sem a etiqueta de endereço, resolvida ao ligar o pacote a uma compra.

### 10.4 Preparado, sem construir

- `stores.integration` e `purchases.externalRef` comportam uma integração oficial futura, loja por loja.
- `purchases.deliverTo = customer` e `shipments.origin = store` comportam o caminho loja → cliente.
- Robô de checkout não entra.

## 11. Caixa, etiqueta, postagem e imposto

### 11.1 Fechamento

O fechamento é uma ação explícita, irreversível sem "Reabrir", como no mercado [pesquisa]. As exigências estão na transição `packing` → `awaiting_shipping_payment` (seção 8.4). A caixa grava zona, faixa, preço e vigência usados, para a cliente ver a linha exata da tabela. Os tamanhos de caixa cadastrados (P, M, G) guardam o peso da caixa vazia e o peso estimado máximo de cada uma. Com isso, a estimativa escolhe a caixa e soma a tara.

**Peso dos produtos.** O catálogo tem pesos em faixa: 171 produtos com 500 g, 25 com 1 kg e 2 com 1,5 kg [código]. Por isso a estimativa é um teto. Cada produto ganha `measuredWeightGrams`, que é opcional: a irmã pesa um produto quando quiser ("Pesar produto" no painel), e a partir daí a estimativa usa o peso medido. Começar pelos mais pedidos melhora a precisão sem exigir um levantamento antes da fase 1.

### 11.2 Declaração e destinatária

- **Itens:** descrição em inglês (ASCII, meia largura), HS de 6 dígitos, quantidade e valor unitário `min(cobradoUnit, pagoUnit)`, no mínimo ¥1. Mais o peso bruto. Sempre "venda pelo valor real", com até 60 conteúdos.
- **Valores padrão:** HS e nome em inglês têm padrão por categoria, que o produto pode trocar. O que a irmã digita num orçamento por link volta para uma biblioteca de produtos (fase 2).
- **Destinatária:** nome como no CPF. CPF no formato `000.000.000-00`, no campo TAX, sem as letras "CPF".
- **Normalização ASCII:** endereço e descrições passam por `normalize('NFKD')`, remoção das marcas e uma tabela curta (`’ ‘ “ ” – — … ß Æ æ Œ œ`), e depois por validação ASCII. Em 18/11, só NFD falhou em "nº", "3º", "1ª", apóstrofo tipográfico, travessão e largura cheia, e NFKD com a tabela resolveu todos [código; teste feito no Node 18]. O que ainda falhar aparece marcado na prévia, para a cliente reescrever.
- **Endereço:** pode ser corrigido dentro do mesmo país até "Registrar etiqueta" (mesma zona, mesmo EMS), com evento. Depois disso, só refazendo a etiqueta. Trocar de país depois do 1º pagamento não é permitido na v1.

### 11.3 Etiqueta e postagem

- **Fase 1:** ficha no painel, com "Copiar" e pré-checagem (ASCII, até 60 itens, HS em todos). A irmã registra a data da etiqueta e o rastreio, com lembrete no 10º dos 14 dias. Etiqueta vencida é refeita, e o rastreio antigo é invalidado por evento.
- **Fase 3:** Ship&co, depois de um envio de teste ao Brasil com CPF (o campo é `consignee_tax_id`) [pesquisa].
- **Postagem:** "Postei" com o valor segurado declarado no balcão. O e-mail de status do My Page fica ligado [pesquisa].
- **Prazos e extravio:** o prazo exibido é de 2 a 3 semanas depois da postagem, mais a alfândega. Aos 30 dias sem entrega, há alerta interno e o botão "Minha caixa não chegou", que abre a ocorrência "extravio" com o protocolo da investigação (até 4 meses; indenização em 1 a 2 meses [pesquisa]).

### 11.4 Imposto, caixa devolvida e restrições

- **Imposto:** guia, alerta contra golpe e comprovante da caixa (descrição, quantidade, preço, frete, seguro e comprovante de pagamento), como página de impressão, sem biblioteca de PDF. Lembrete no 10º dia.
- **Caixa devolvida:** vai para `returned`, com a escolha da cliente (seção 8.4).
- **Proibidos:** ficam inativos enquanto só o Brasil estiver aberto (a coluna `isActive` já existe [código]). As linhas por link passam por um checklist sem resposta pré-marcada.
- **Lítio:** o aparelho com bateria de lítio (Medicube AGE-R [código]) fica "sob consulta" até a regra ser confirmada (provisório 26). Se voltar à vitrine, só pode ser pedido sozinho, e o aviso, aceito no 1º pagamento, fala do risco para a caixa inteira.
- **Regras por destino** só entram quando outro país abrir. O lançamento é só com EMS, mas a caixa grava o serviço usado.

## 12. Conversa e avisos

### 12.1 Conversa assíncrona

- Há duas conversas desde a fase 1: uma **por pedido** e uma **geral**, por cliente ("Fale com a loja"). As duas ficam na mesma tabela da linha do tempo (`events`, tipo mensagem; `orderId` vazio quer dizer conversa geral), com visibilidade `customer` ou `internal`. As notas internas nunca chegam à cliente, e isso tem teste.
- Eventos com fotos e mensagens aparecem num histórico só, com o filtro "só mensagens".
- A tela consulta o servidor a cada 10 a 15 s, só com a aba visível (Page Visibility API), sem WebSocket.
- O prazo de resposta publicado aparece fixo, no fuso da cliente.
- Limites: 2.000 caracteres, 3 fotos e um máximo de mensagens por minuto.
- Os marcadores de leitura ficam em colunas do pedido e da conta, porque a linha do tempo não aceita edição.

### 12.2 Linha do tempo que não se apaga

- Toda transição, foto, devolução, aviso e mensagem vira um evento, com autor, data e hora, estado anterior e estado novo.
- Um trigger do SQLite bloqueia UPDATE e DELETE. A única exceção é a anonimização da LGPD, que só apaga o texto e marca `redactedAt`.
- O "Próximo passo" da cliente e a fila da irmã saem do mesmo mapa de estados.

### 12.3 Avisos por e-mail (v1)

O canal é o Resend, a partir de domínio próprio com SPF e DKIM; DMARC `p=none` é recomendado [pesquisa].

- **Outbox:** o aviso é gravado na mesma transação da mudança e enviado pelo ciclo de tarefas. As novas tentativas são idempotentes e param antes das 24 h. Depois disso, "Reenviar aviso" no painel gera uma chave nova.
- **Entrega real:** o webhook do Resend grava entregue, devolvido e reclamação. Um endereço devolvido fica marcado como inválido, e o site mostra a faixa de aviso à cliente.
- **Cota:** fila com prioridade (cobrança, código e prazo antes de lembrete) e contador diário que segura os avisos não urgentes perto do limite de 100 e alerta para passar ao plano pago.
- **Conteúdo:** o e-mail nunca leva link de pagamento nem pede dados; só "Ver pedido", no domínio do site. O aviso de nova mensagem não traz o texto e só sai se a mensagem não for lida em 10 minutos.
- **Respostas:** o Reply-To aponta para uma caixa real, fora do Resend, com resposta automática apontando para a conversa do pedido. No primeiro pedido, a tela sugere procurar o e-mail no spam e marcar o remetente como confiável.
- **Antes da confirmação do e-mail:** só sai o código. Pedidos de conta ainda não confirmada chegam à irmã num resumo, não num e-mail por pedido.

| Quem recebe | Avisos                                                                                                                                                                                                                                                                                                                                 |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cliente     | Pedido recebido; código; orçamento pronto e lembrete de validade; pagamento confirmado; compras concluídas, com a devolução; itens chegaram (um por conferência); caixa pronta e lembretes; frete pago; postagem com rastreio e guia do imposto; lembrete do 10º dia; "Chegou?"; caixa devolvida; devolução; ocorrência; senha trocada |
| Irmã        | Pedido novo (ou resumo); pagamento; mensagem; problema relatado; alerta de novo login                                                                                                                                                                                                                                                  |

**Outros canais:** Web Push para a irmã na fase 3, com o painel instalado e um resumo às 8h do Japão. WhatsApp, só se o e-mail não bastar. O Instagram continua como vitrine, com resposta automática apontando para o site, sem integração [pesquisa].

## 13. Ocorrências e casos especiais

### 13.1 Tipos de ocorrência

Toda ocorrência tem tipo, quem abriu, opções, opção padrão, prazo e resolução. As devoluções ficam ligadas a ela por `refunds.issueId`.

| Tipo                                              | Abre                                                           | Opções (padrão em negrito)                                                  | Efeito enquanto aberta                              |
| ------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------------------- | --------------------------------------------------- |
| Problema relatado (avaria, item errado, faltando) | Cliente, até 7 dias depois da entrega ou na janela de fotos    | Depende do caso; item errado: trocar / **devolver o valor** / aceitar assim | Bloqueia o fechamento da caixa e o "Concluído"      |
| Compra atrasada                                   | Sistema, 5 dias úteis depois da previsão                       | **Esperar até ⟨data⟩, depois enviar sem o item** / enviar sem ele agora     | Segura a linha                                      |
| Caixa parada (frete não pago)                     | Sistema, N dias depois do fechamento                           | Pagar o frete / **cancelar com a devolução da política**                    | —                                                   |
| Caixa devolvida                                   | Irmã, ao registrar a volta                                     | Reenviar / **reembolso pela política**                                      | —                                                   |
| Extravio                                          | Cliente ("Minha caixa não chegou") ou irmã (alerta de 30 dias) | **Reembolso antes da indenização** / esperar a indenização                  | Tira o pedido dos alertas quando resolvida          |
| Contestação                                       | Sistema, pelo evento do provedor                               | Responder com provas                                                        | Bloqueia devoluções e cancelamento daquela cobrança |
| Desistência                                       | Cliente ("Quero desistir")                                     | Conforme a política (13.3)                                                  | Bloqueia o "Concluído"                              |
| Contestação de peso                               | Cliente, antes de pagar a 2ª                                   | Nova pesagem                                                                | A cobrança 2 é anulada se a caixa for reaberta      |
| Pacote sem dono                                   | Irmã                                                           | Ligar o pacote a uma compra                                                 | —                                                   |

### 13.2 Cancelamento

- **Antes de a compra começar:** a cliente usa "Cancelar e receber tudo de volta", com devolução integral da cobrança 1, ou "Tirar este item", com devolução parcial.
- **Depois:** "Quero desistir" fica visível até a entrega. Ele grava data e hora e abre uma ocorrência, que a irmã resolve pela política (provisório 6).
- O aviso "depois que eu comprar não dá para cancelar", na forma que o advogado aprovar, aparece no momento do 1º pagamento.

### 13.3 Desistência em 7 dias e defeitos (CDC)

A política depende do advogado (provisório 6 e 35), mas o mecanismo existe desde a fase 1:

- "Quero desistir" fica visível por 7 dias a partir da entrega, contados pelo rastreio ou pelo "Recebi". Ele grava data e hora e abre a ocorrência "desistência", com as instruções de devolução do produto e quem paga o frete.
- "Reportar defeito" segue os prazos legais (30 ou 90 dias [pesquisa: CDC, art. 26]).
- O "Concluído" derivado não esconde esses dois botões.
- O pedido continua `delivered`. A resolução fica na ocorrência, e as devoluções, uma por cobrança, ficam ligadas a ela.

Padrão proposto: devolução integral das duas cobranças com o retorno do produto. A alternativa é reembolsar sem retorno, em itens baratos (inferência: o frete do Brasil ao Japão pode custar mais que o item).

### 13.4 Pagamento feito fora do site

Durante a transição, uma cliente pode pagar pelo caminho antigo. Padrão (provisório 41): o valor é devolvido, e ela paga pelo site. A alternativa é a ação "Registrar pagamento recebido fora do site", com senha de novo, comprovante, conferência no extrato e uma tentativa do tipo `manual`.

## 14. Painel da irmã

### 14.1 Fila e detalhe do pedido

- **Cartões da fila:** seção 7, passo 1.
- **"Problemas" junta:** ocorrências abertas, devoluções que falharam, avisos que não saíram ou voltaram, pagamento divergente, conciliação parada, câmbio vencendo, caixa sem entrega há 30 dias, prazo de compra vencido e prazo de devolução do provedor chegando.
- **Detalhe do pedido:** a seção "Agora", que já existe [código], vira o padrão. Só aparecem as ações válidas para o estado, e o seletor livre "Corrigir o status ou cancelar" sai. Abaixo ficam a linha do tempo completa (com os eventos internos), a conversa, as duas notas e as fotos.
- **Outras telas:** a lista de pedidos atual (com filtro e busca, já com os novos estados), Configurações e Resumo.

### 14.2 Digitar pouco e operar com segurança

- **O que já vem preenchido:** preço orçado, total da compra, peso estimado, HS e nome em inglês. O teclado é numérico para peso e preço (`inputmode`).
- **Câmera e área de transferência:** a foto abre a câmera direto (`capture`) e é reduzida e reprocessada no próprio celular. "Colar" e "Copiar" usam a área de transferência.
- **Toques seguros:** cada toque é idempotente. "Desfazer" (10 s) substitui as janelas de confirmação, exceto nas ações com dinheiro da cliente: devolução, cancelamento com devolução e mudança de taxa, câmbio ou tabela. Nessas, a senha é pedida de novo se a última autenticação tiver mais de 15 minutos.

### 14.3 Pausa

Configuração "Pausa até ⟨data⟩", com uma mensagem (provisório 40). Durante a pausa:

- o carrinho e a conversa avisam "orçamentos a partir de ⟨data⟩";
- os prazos publicados dos pedidos abertos contam a partir do fim da pausa;
- a validade da cobrança 2 e as janelas automáticas que prejudicariam a cliente são estendidas;
- o aviso de câmbio vencendo chega antes de a pausa começar.

Opcional: um papel `support`, para alguém da família responder conversas, com TOTP, sem acesso a dinheiro nem a CPF.

### 14.4 Resumo e medições

O resumo de 30 dias continua, mas soma dinheiro real (seção 9.9). Ele também passa a mostrar os tempos reais de resposta, orçamento, compra e postagem, medidos pelos eventos, para a irmã publicar só prazos que consegue cumprir.

### 14.5 Identidade e acessibilidade

- **Identidade:** continuam os tokens rosa e branco, os títulos serifados e o torii. O painel ganha mais densidade e contraste AA, para ler na luz da loja.
- **Status e estado:** o status nunca é indicado só por cor, e as mudanças de estado são anunciadas por `aria-live`.
- **Foco, erros e fotos:** depois de cada ação o foco vai para o lugar certo, os erros ficam ligados ao campo e as fotos têm texto alternativo.
- **Teclado:** o painel funciona por teclado no PC.

## 15. Dados pessoais e segurança

### 15.1 O que coletar e quando

| Momento                 | Dados                                                                                                                                        |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Cadastro                | Nome, e-mail, senha e o fuso do navegador                                                                                                    |
| Carrinho                | Só o país                                                                                                                                    |
| Passo 2 do 1º pagamento | Endereço, nome como no CPF e CPF (só para o Brasil), com a finalidade ao lado de cada campo. Telefone só se o My Page exigir (provisório 33) |
| Aceite                  | IP, navegador, data e hora                                                                                                                   |

O Instagram vira opcional. O site valida os dígitos do CPF e avisa que a situação cadastral e o nome igual ao da Receita ficam por conta da cliente [pesquisa].

### 15.2 Proteção

- **CPF:** cifrado na aplicação (AES-256-GCM do `node:crypto`, com a chave fora do banco), mascarado em telas e logs, e inteiro só na ficha da etiqueta, ao tocar, com o acesso registrado.
- **Fotos:**
  - são reprocessadas no navegador; o canvas gera um arquivo novo, sem EXIF (inferência);
  - o servidor confere o tipo pelos bytes iniciais, o tamanho e a ausência de EXIF ou GPS, e recusa a foto se ainda houver metadados;
  - ficam fora de `static`, com nome aleatório, e são servidas por uma rota que confere a dona ou a admin, com `nosniff`;
  - é preciso ajustar o `BODY_SIZE_LIMIT` do adapter-node.
- **Acesso:** pedido, evento ou foto de outra conta respondem 404, como se não existissem. É o padrão que `findCustomerOrder` já segue [código].

### 15.3 LGPD e APPI

Leitura da lei, não parecer [pesquisa].

- **Bases legais:** contrato, para o pedido e os avisos; exercício de direitos, para as provas; legítimo interesse, para os logs; consentimento, só para marketing.
- **Pequeno porte:** a irmã não precisa de encarregado, mas precisa de um canal para a titular, e os prazos contam em dobro.
- **Meus dados:** a titular baixa, corrige e exclui. Excluir é anonimizar: o registro fiscal de venda e remessa fica por cerca de 7 anos, e fotos e conversas são apagadas depois do prazo de retenção (provisório 29).
- **Política de privacidade:** lista cada provedor com o país e o mecanismo (art. 33 da LGPD; art. 28 da APPI), em que o provedor com medidas equivalentes dispensa consentimento, e tem um bloco APPI.
- **Incidente:** o roteiro prevê aviso à ANPD e às titulares em 3 dias úteis (em dobro), relatório preliminar e final à PPC e registro por 5 anos.

### 15.4 Conta (antes de receber dinheiro)

- **Login:** limite de tentativas por conta e por IP, com espera crescente, e campo-isca contra robôs. As tentativas são contadas em `security_events`.
- **Senha:**
  - a troca pede a senha atual e derruba as outras sessões;
  - lista local de senhas comuns, com o Pwned Passwords como opcional (nível 2);
  - Argon2id pelo `crypto.argon2` do Node 24.7+, em formato com versão; o hash scrypt atual é refeito no próximo login [pesquisa].
- **Cookie e cabeçalhos:** `__Host-session`, HSTS e CSP pela configuração do SvelteKit.
- **Cadastro:** resposta neutra. Hoje ele diz "Já existe uma conta com esse e-mail." [código].
- **Tokens:** um só mecanismo. Código de 6 dígitos para confirmar o e-mail (com hash, 15 minutos e 5 tentativas) e link de 128 bits para redefinir a senha (com hash, uso único e 30 minutos; derruba as sessões).
- **Painel:**
  - TOTP obrigatório, feito com o HMAC do `node:crypto`, e códigos de recuperação com hash;
  - novo login a cada 24 h e depois de 1 h sem uso;
  - senha de novo antes de mexer com dinheiro;
  - e-mail de alerta de novo login.

### 15.5 Correções conhecidas

1. `destinationAfterLogin` (`src/lib/server/auth.ts`) aceita um destino com tabulação logo depois da barra, que o navegador transforma em `//domínio-externo` [código; achado do Codex]. A função passa a resolver o destino com `new URL(destino, url.origin)` e a exigir a mesma origem.
2. Trocar senha ou papel, inclusive por `scripts/create-user.ts`, apaga as sessões da conta. Hoje uma cliente promovida a admin vira admin na sessão que já estava aberta [código].
3. O webhook recebe JSON e verifica a assinatura sobre o corpo bruto.
4. O `package.json` ganha `engines` (Node ≥ 24.7). O `.npmrc` já tem `engine-strict=true` [pesquisa].

### 15.6 Logs, testes e operação

- **`security_events`:** tabela só de inclusão, sem dado pessoal em claro. Guarda falhas de login, cadastros, redefinições, 2FA, revelação de CPF e ações de dinheiro.
- **Testes com `node --test`, proporcionais ao risco:**
  - transições permitidas e proibidas;
  - cobranças, acerto, arredondamento, imposto, seguro e EMS por vigência;
  - invariantes I1 a I5;
  - CPF e ASCII;
  - idempotência do webhook, da devolução e da outbox (webhook e conciliação ao mesmo tempo geram uma devolução só);
  - acesso a pedido e a foto de outra conta;
  - limite de tentativas e tokens;
  - nota interna nunca visível à cliente.
- **CI** no GitHub Actions: check, lint, testes e build.
- **Backup:** diário, do banco e das fotos, cifrado e fora do servidor, com restauração testada.

## 16. Prevenção de erros

| Risco                                                               | Prevenção                                                                                                                                         | Recuperação                                                                                          |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Pagamento falso, print ou confirmação pela página de retorno        | Webhook assinado + consulta à API, com valor, moeda e referência conferidos                                                                       | A tentativa divergente vai para "Problemas" sem avançar o pedido; a conciliação corrige              |
| Webhook repetido, fora de ordem ou perdido                          | `UNIQUE(provider, eventId)`, status que só avança, conciliação a cada 10 min e diária, botão "Já paguei, verificar agora"                         | Reprocessar é seguro; o painel avisa se a conciliação parar                                          |
| Duas tentativas pagas, ou cobrança anulada paga depois              | Uma tentativa paga por cobrança; a antiga é expirada no provedor, quando possível                                                                 | Devolução automática da sobra, com chave natural                                                     |
| Duas devoluções para o mesmo fato                                   | `refunds UNIQUE(reason, scope)` e I2 por UPDATE condicional                                                                                       | Teste com webhook e conciliação ao mesmo tempo                                                       |
| Toque duplo, aba velha ou corrida (cancelar enquanto a irmã compra) | UPDATE condicional por estado e versão, `clientActionId` e quantidades condicionais; "Vou comprar agora" antes de abrir a loja online             | "Já registrado"; se o cancelamento ganhou, o "Peguei" avisa "pedido cancelado, devolva à prateleira" |
| Comprar sem pagamento ou registrar a mesma compra duas vezes        | A lista só mostra pedidos pagos; `UNIQUE(storeId, storeOrderNumber)`                                                                              | "Desfazer" em 10 s; depois, evento de correção; a sobra vai para o contador de estoque               |
| Item faltou ou o preço subiu                                        | Regras escolhidas no 1º pagamento e teto na linha; "Não achei nesta visita" separado de "Desistir de procurar"                                    | Acerto automático; "Comprar e absorver"                                                              |
| Unidade perdida, avariada, errada ou retirada depois da compra      | `lostQty` com motivo; linha resolvida com `checked + lost + unavailable = quantity`                                                               | Devolução da unidade (I5); a ocorrência define trocar, devolver ou aceitar                           |
| Compra online que não chega                                         | Previsão registrada e ocorrência automática depois de 5 dias úteis                                                                                | A cliente escolhe esperar ou enviar sem o item                                                       |
| Item proibido comprado ou postado                                   | Proibidos inativos, aviso de lítio, checklist nas linhas por link e lista de pedidos afetados ao inativar                                         | "Retirar item"; raio X leva a `returned` e ao reenvio pago pela loja quando a culpa é dela           |
| CPF ou nome errado retém a caixa                                    | Dígitos validados, "nome como no CPF", prévia da etiqueta e correção até "Registrar etiqueta"                                                     | Refazer a etiqueta, nunca à mão                                                                      |
| Caractere fora do ASCII na etiqueta                                 | NFKD, tabela curta, validação e prévia                                                                                                            | A prévia marca o que a cliente precisa reescrever                                                    |
| Erro ao redigitar a etiqueta                                        | Ficha gerada com "Copiar", pré-checagem e aviso do código 2D                                                                                      | Refazer antes de postar; Ship&co na fase 3                                                           |
| Peso ou medidas errados                                             | Foto da balança obrigatória, alerta acima de 1,2 vez ou abaixo de 0,2 vez o estimado, tamanhos cadastrados e limites                              | "Contestar o peso" ou "Reabrir caixa" antes de pagar; depois, a loja absorve                         |
| Troca de tabela (a próxima é em 01/02/2027)                         | Tabelas com vigência; estimativa dupla e cartão "Postar antes da troca" só quando há tabela futura cadastrada; preço garantido dentro da validade | A loja absorve a diferença                                                                           |
| Etiqueta vencida (14 dias)                                          | Data registrada e lembrete no 10º dia                                                                                                             | Nova etiqueta; o rastreio antigo é invalidado por evento                                             |
| Câmbio velho                                                        | Trava na criação da cobrança; cobrança aberta nunca muda                                                                                          | —                                                                                                    |
| Devolução que falha (sem saldo)                                     | Saldo de reserva antes de remeter ao Japão [pesquisa] e chave gravada antes                                                                       | Fila com nova tentativa, alerta e Pix manual registrado como último recurso                          |
| Centavo a mais devolvido                                            | Arredondamento para baixo e I2                                                                                                                    | O cancelamento total devolve o restante exato                                                        |
| Aviso que não chega                                                 | Domínio com SPF e DKIM, webhook de entrega, outbox com prioridade e página do pedido como fonte da verdade                                        | Faixa para a cliente, "Reenviar aviso" e o cartão "não abriu o pedido há N dias"                     |
| E-mails para endereços de terceiros (abuso)                         | Antes da confirmação, só sai o código, com limites de reenvio; resumo à irmã                                                                      | —                                                                                                    |
| Itens trocados entre pedidos                                        | Saquinho por código, uma foto por pedido em cada conferência e janela de 24 h                                                                     | A ocorrência na linha bloqueia a caixa                                                               |
| Caixa parada (imposto não pago, extravio, avaria)                   | Imposto estimado e aceito antes, guia, lembrete no 10º dia, seguro e alerta aos 30 dias                                                           | `returned` com a escolha da cliente; ocorrência "extravio"                                           |
| Cliente some antes da 2ª cobrança                                   | Lembretes e "Gerar nova cobrança do frete"                                                                                                        | Ocorrência "caixa parada" com padrão e prazo                                                         |
| Status trocado errado no painel                                     | Sem seletor livre; transições proibidas testadas                                                                                                  | Correção por evento com motivo                                                                       |
| Foto revela a casa da irmã                                          | Reprocessamento no aparelho, recusa no servidor se houver metadados e lembrete para não fotografar a etiqueta de endereço                         | Ocultar o arquivo (o evento fica) e registrar o incidente                                            |
| Conta da irmã invadida                                              | TOTP, limite de tentativas, sessão curta, senha antes de dinheiro e alerta de novo login                                                          | Encerrar sessões, trocar senha e TOTP e seguir o roteiro de incidente                                |
| Cliente vê pedido ou foto de outra                                  | Toda consulta filtra pela dona; fotos por rota autorizada; teste                                                                                  | 404                                                                                                  |
| Golpe pela conversa                                                 | Aviso fixo; alerta quando a mensagem da irmã tem chave Pix ou link externo                                                                        | —                                                                                                    |
| Contestação ou MED                                                  | Provas guardadas e nome reconhecível na fatura                                                                                                    | Ocorrência "contestação" com pacote de provas                                                        |
| Irmã indisponível                                                   | Pausa com prazos estendidos                                                                                                                       | Papel `support` opcional                                                                             |

## 17. Modelo de dados, migração e reuso do código

### 17.1 Tabelas

São 10 estados e 17 tabelas novas: as 16 da síntese mais `job_lease`.

| Tabela              | Situação             | Papel                                                                       | Campos principais                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------- | -------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`             | Muda                 | Clientes, admin e, se adotado, `support`                                    | Os atuais + `emailVerifiedAt`, `emailBouncedAt`, `timeZone` (IANA), `passwordChangedAt`, `passwordHash` com versão (`argon2id$…`), `totpSecretEnc`, `recoveryCodeHashes`, `generalCustomerReadAt`, `generalAdminReadAt`, `anonymizedAt`                                                                                                                                                                                                                              |
| `sessions`          | Muda                 | Sessões, com o token guardado como hash                                     | Os atuais + `createdAt`, `lastSeenAt`, `mfaVerifiedAt`, `reauthAt`                                                                                                                                                                                                                                                                                                                                                                                                   |
| `auth_tokens`       | Nova                 | Confirmação de e-mail e redefinição de senha                                | `userId`, `purpose`, `secretHash`, `expiresAt`, `usedAt`, `attempts`                                                                                                                                                                                                                                                                                                                                                                                                 |
| `security_events`   | Nova                 | Log só de inclusão; conta tentativas                                        | `kind`, `userId?`, `emailHash?`, `ipHash`, `createdAt`                                                                                                                                                                                                                                                                                                                                                                                                               |
| `addresses`         | Nova                 | Endereços salvos                                                            | `userId`, `recipientName`, `taxIdEnc`, `taxIdLast2`, `phone?`, `postalCode`, `street`, `number`, `complement`, `district`, `city`, `state`, `countryCode`, `isDefault`                                                                                                                                                                                                                                                                                               |
| `shipping_regions`  | Muda (vira destinos) | Um país por linha                                                           | `countryCode`, `name`, `emsZone` (1 a 5), `enabled`, `requiresTaxId`, `blockedReason`                                                                                                                                                                                                                                                                                                                                                                                |
| `shipping_rates`    | Muda                 | Tabela EMS oficial por zona e vigência                                      | `zone`, `effectiveFrom`, `maxWeightGrams`, `priceJpy`, `checkedAt`, `sourceUrl`, com `UNIQUE(zone, effectiveFrom, maxWeightGrams)`                                                                                                                                                                                                                                                                                                                                   |
| `tariffs`           | Nova                 | Tarifas externas com vigência                                               | `key` (seguro EMS, imposto de importação, ICMS mínimo e máximo, IOF), `value` (inteiro, em bps ou ienes), `effectiveFrom`, `checkedAt`, `sourceUrl`                                                                                                                                                                                                                                                                                                                  |
| `store_settings`    | Muda                 | Parâmetros da operação                                                      | Os atuais + `fxUpdatedAt`, `fxValidUntil`, `priceToleranceBps`, `quoteValidityHours`, `autoRenewMaxAgeDays`, `maxOpenQuoteRequests`, `shippingChargeValidityDays`, `stuckBoxDays`, `photoWindowHours`, `claimWindowDays`, `purchaseLeadDays`, `lateArrivalBusinessDays`, `maxCartWeightGrams`, `boxSizes` (JSON com tara), `weightAlertRange`, `substitutesEnabled`, `marginEnabled`, `publishedDeadlines` (JSON), `pausedUntil`, `pauseMessage`, `lastReconciledAt` |
| `stores`            | Nova                 | Lojas fornecedoras                                                          | `name`, `kind`, `domains`, `deliversAbroad`, `integration`, `notes`, `position`                                                                                                                                                                                                                                                                                                                                                                                      |
| `categories`        | Muda                 | Padrões alfandegários                                                       | Os atuais + `defaultHsCode`, `defaultCustomsNameEn`                                                                                                                                                                                                                                                                                                                                                                                                                  |
| `products`          | Muda                 | Catálogo                                                                    | Os atuais + `storeId`, `sourceUrl`, `priceCheckedAt`, `hsCode?`, `customsNameEn?`, `measuredWeightGrams?`, `shippingWarning` (lítio). Proibidos com `isActive = false`                                                                                                                                                                                                                                                                                               |
| `orders`            | Muda                 | O pedido: contrato com a cliente                                            | Os atuais + `status` (10 estados), `version`, `destinationCountry`, `emsZone`, `termsVersion`, `addressSnapshot` (JSON com CPF cifrado), `rulesSnapshot`, `purchaseStartedAt`, `settledAt`, `customerReadAt`, `adminReadAt`, `legacy`, `cancelReason`, `cancelledBy`. `instagramHandle` vira opcional, e `internationalShippingJpy` vira só estimativa                                                                                                               |
| `order_items`       | Muda                 | Linhas das três origens                                                     | `kind`, `productId?`, `sourceUrl`, `customerPhotoId`, `variantText`, `storeId`, `quantity`, `unitPriceJpy` (orçado), `chargedUnitJpy` (com margem), `priceType`, `maxUnitPriceJpy`, `unavailableQty`, `checkedQty`, `lostQty`, `lineStatus`, `reviewUntil`, `weightGrams`, `hsCode`, `customsNameEn`, `substituteText`                                                                                                                                               |
| `charges`           | Nova                 | Valor devido e aceito                                                       | `orderId`, `shipmentId?`, `kind`, `status`, `amountJpy`, `currency`, `amountMinor`, `paidMinor`, `refundedMinor`, `disputedMinor`, `fxBrlCentsPerHundredJpy`, `fxAt`, `validUntil`, `breakdown` + `valuesHash`, `acceptedAt`, `acceptedIp`, `acceptedUserAgent`, `termsVersion`, `paidAt`, `refundDeadlineAt`, `version`                                                                                                                                             |
| `payment_attempts`  | Nova                 | Cada QR de Pix ou checkout                                                  | `chargeId`, `provider` (`real`, `fake`, `manual`), `providerRef`, `idempotencyKey` (único), `status`, `expiresAt`, `paidAt`, `paidAmountMinor`                                                                                                                                                                                                                                                                                                                       |
| `payment_events`    | Nova                 | Caixa de entrada dos webhooks                                               | `provider`, `eventId`, `UNIQUE(provider, eventId)`, `type`, `bodyHash`, `receivedAt`, `processedAt`, `result`                                                                                                                                                                                                                                                                                                                                                        |
| `refunds`           | Nova                 | Devoluções                                                                  | `chargeId`, `attemptId?`, `issueId?`, `reason`, `scope` (com `UNIQUE(reason, scope)`), `amountMinor`, `amountJpy`, `lines` (JSON), `idempotencyKey`, `status`, `method` (`provider` ou `manual_pix`), `providerRef`, `proofAttachmentId?`, `failureReason`, `createdBy`, `completedAt`                                                                                                                                                                               |
| `purchases`         | Nova                 | Compra online, visita a loja física ou pedido da cliente (redirecionamento) | `storeId`, `channel`, `madeBy`, `storeOrderNumber` com `UNIQUE(storeId, storeOrderNumber)`, `totalPaidJpy`, `receiptTotalJpy`, `receiptPhotoId`, `startedAt`, `purchasedAt`, `expectedAt`, `closedAt`, `deliverTo`, `externalRef`                                                                                                                                                                                                                                    |
| `purchase_items`    | Nova                 | Liga compras e linhas; sobras de estoque                                    | `purchaseId`, `orderItemId?` (nulo = sobra), `productId?`, `quantity`, `unitPaidJpy`, `receivedQty`                                                                                                                                                                                                                                                                                                                                                                  |
| `shipments`         | Nova                 | A caixa                                                                     | `orderId`, `addressSnapshot` (ASCII, CPF cifrado), `origin`, `service`, `boxSize`, `weightGrams`, dimensões, `contentsPhotoId`, `scalePhotoId`, `rateZone`, `rateEffectiveFrom`, `emsJpy`, `declaredValueJpy`, `insuredValueJpy`, `insuranceJpy`, `declaration` (JSON), `closedAt`, `voidedAt`, `labelCreatedAt`, `trackingNumber` (único), `postedAt`, `deliveredAt`, `returnedAt`, `returnReason`, `paidByStore`                                                   |
| `events`            | Nova                 | Linha do tempo e conversa, só de inclusão                                   | `userId` (dona), `orderId?`, `type`, `actor`, `actorUserId?`, `fromStatus`, `toStatus`, `body`, `data` (JSON), `visibility`, `clientActionId` (único quando houver), `createdAt`, `redactedAt`. Trigger bloqueia UPDATE e DELETE, exceto a anonimização                                                                                                                                                                                                              |
| `attachments`       | Nova                 | Fotos e comprovantes                                                        | `id` aleatório, `userId` (dona), `orderId?`, `eventId?`, `kind`, `visibility`, `storageKey`, `mime`, `bytes`, `sha256`, `uploadedBy`, `createdAt`, `deleteAfter`, `hiddenAt`                                                                                                                                                                                                                                                                                         |
| `issues`            | Nova                 | Ocorrências                                                                 | `orderId?`, `orderItemId?`, `shipmentId?`, `chargeId?`, `type`, `status`, `openedBy`, `options` (JSON), `defaultOption`, `deadline`, `resolution`, `createdAt`, `resolvedAt`                                                                                                                                                                                                                                                                                         |
| `outbox`            | Nova                 | Avisos confiáveis                                                           | `eventId?`, `channel`, `template`, `priority`, `recipient`, `payload`, `idempotencyKey` (único), `status` (`pending`, `sent`, `delivered`, `bounced`, `complained`, `failed`, `skipped`), `attempts`, `nextAttemptAt`, `sendAfter`, `sentAt`, `lastError`                                                                                                                                                                                                            |
| `job_lease`         | Nova                 | Impede que o ciclo de tarefas rode duas vezes                               | `name`, `owner`, `until`                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `kits`, `kit_items` | Sem mudança          | Kits da vitrine                                                             | Um kit continua virando linhas no pedido                                                                                                                                                                                                                                                                                                                                                                                                                             |

### 17.2 Migração

- **Numeração:** as migrações começam na 0005. No SQLite, tornar `orders.instagram_handle` e `order_items.product_id` opcionais exige recriar as tabelas. O drizzle-kit gera essa migração, mas ela precisa ser conferida com `foreign_keys` ligado.
- **Status:** `ORDER_STATUSES` mantém os 5 códigos e ganha `packing`, `awaiting_shipping_payment`, `ready_to_ship`, `delivered` e `returned`.
- **Tabelas EMS, destinos, tarifas e dados de produtos** (loja, HS, nome em inglês, avisos e proibidos inativos) entram por migração de dados e por um script de sincronização por slug, porque `seed.ts` só popula banco vazio [código].
- **Pedidos existentes:** este app ainda não está publicado (a versão no ar é a página do muse.ai), e o banco local não tem pedidos nem usuários, conferido em 23/11 numa cópia. Enquanto nada for publicado, as migrações novas podem ser geradas de novo à vontade. O caminho `legacy` só é necessário se a fase 0 for ao ar e receber pedidos antes da fase 1 (provisório 42). Nesse caso, os pedidos anteriores à fase 1 ganham `legacy = 1` e só aceitam "Registrar rastreio", "Marcar entregue" e "Cancelar".
- **Banco local atrasado:** o `local.db` tem as migrações 0000 a 0003 e não tem a 0004 (conferido em 23/11). Antes de tudo, rode `npm run db:migrate` com o Node 24.

### 17.3 O que se reaproveita

- **`pricing.ts`** [código]: ficam `jpyToBrlCents` e os inteiros. `orderTotalJpy` hoje soma o EMS estimado ao total e passa a não somar. Entram funções puras para a cobrança 1, o teto da linha, o acerto, a cobrança 2, o seguro, a faixa do imposto e a conversão da devolução.
- **`orders.ts`** [código]: ficam `quoteCart`, `createOrder`, `generateOrderCode` (o código vai também no saquinho), `findCustomerOrder`, `listOrders` e `countOrdersByStatus`. `updateOrderStatus`, que troca o status livremente, dá lugar a `transitionOrder(db, código, ação, ator, dados)`. `validateOrderCustomer` passa a tratar o Instagram como opcional.
- **`order-status.ts`**: vira o mapa único de estados (seção 8.3). Saem os textos que mandam a cliente ao direct.
- **`admin/pedidos/[code]`** [código]: o mapa de etapas e a seção "Agora" viram o padrão. O bloco "Corrigir o status ou cancelar" e a action `?/status` saem, e entra uma action por transição.
- **`db/index.ts`** importa `$app/env` [código], então as regras novas ficam em módulos sem `$app`, com imports terminados em `.ts`. As funções que tocam o banco recebem o `db` por parâmetro, e os testes criam um SQLite temporário com o `migrate()` do drizzle-orm, já instalado.
- **`shipping.ts`**: a busca da faixa passa a receber a zona e a data. A tabela pública mostra a atual e a de 01/02/2027.
- **`cart.ts`**: o carrinho em cookie continua para a vitrine, e a região vira país. As linhas por link são criadas no servidor.
- **`auth.ts`, `hooks.server.ts`, `password.ts`, `accounts.ts`, `scripts/create-user.ts`**: mudanças da seção 15. O ciclo de tarefas começa no hook de inicialização do servidor do SvelteKit 3 instalado (conferir o nome do hook), com `job_lease`.
- **`search.ts`** [código]: `normalizeSearchText` não serve para a etiqueta. Ao lado dele nasce o helper de etiqueta (seção 11.2).
- **`dashboard.ts`** [código]: fica a estrutura de períodos. Sai `PAID_STATUSES`, que soma estimativas.
- **Componentes:** `OrderSummary` (uma nota por cobrança), `OrderProgress` e `Steps` (linha do tempo), `OrderStatusBadge`, `LocalDate`, `TextField`, `AuthCard` e os do painel. A identidade "a prateleira e a nota" fica.
- **Textos que mudam por fase:** `Notices.svelte`, `Forwarding.svelte`, `MoreCategories.svelte`, `HowItWorks.svelte`, `SiteFooter.svelte`. `order-summary.ts`, o texto para colar no direct, fica opcional até sair.
- **`package.json`**: `engines` (Node ≥ 24.7) e um script de teste com `node --test`, sem dependência nova.

## 18. Fases de entrega

### Fase 0: base segura e o fluxo atual no trilho (sem dinheiro)

Nada aqui depende de decisão da irmã, do contador ou do domínio. Por padrão, a fase 0 é preparação interna, e o primeiro lançamento público é a fase 1 inteira (provisório 42). Se ela for ao ar antes, já melhora o fluxo de hoje: histórico, e-mails e frete certo.

- **Segurança:** seção 15, com as correções conhecidas, `__Host-`, HSTS, CSP, resposta neutra no cadastro, senhas comuns, Argon2id, confirmação de e-mail, redefinição de senha e TOTP no painel.
- **E-mail:** a outbox e o envio ficam atrás de uma interface. Um adaptador só registra as mensagens, para desenvolvimento e testes. O Resend, com domínio próprio e SPF e DKIM, entra quando o domínio existir (provisório 22).
- **Fluxo atual no trilho:** a tabela `events`, só de inclusão, e a máquina de estados sobre os 5 status atuais, com ações explícitas. O seletor livre sai, e "Enviado" passa a exigir rastreio.
- **Dados:** tabela EMS oficial nas duas vigências; destinos, um por país; HS, nome em inglês, loja e avisos nos produtos, com padrão por categoria; proibidos inativos; o total deixa de somar o EMS estimado.
- **Textos:** saem "sem troca por arrependimento" e "política combinada na conversa".
- **Infra:** testes com `node --test` e CI. O backup entra antes do primeiro lançamento público.

### Fase 1: vitrine inteira no site, só para o Brasil

Tem quatro marcos:

1. Orçamento em lote; cobrança 1 com `PaymentProvider`, no adaptador falso até a decisão do dinheiro; aprovar e pagar em dois passos; endereço e CPF; regras de exceção; webhook e conciliação.
2. Lista de compras e modo loja; compra online; chegadas; fotos por conferência; acerto com devolução automática; ocorrências.
3. Fechar e pesar a caixa; cobrança 2; declaração e ficha de etiqueta com ASCII.
4. Postagem, rastreio, guia do imposto, entrega, relatos, desistência, caixa devolvida e extravio.

Entram também:

- conversa por pedido e geral, e a fila "Agora";
- juntar pedidos não pagos e pausa;
- páginas legais revisadas pelo advogado;
- "Como funciona" com fotos reais e o resumo com dinheiro real.

O Instagram vira opcional. A fase só entra no ar inteira: deixar a 2ª cobrança no direct repetiria o "Enviado" com "frete a combinar". O desenvolvimento não espera a decisão do dinheiro, graças ao adaptador falso, mas o lançamento espera.

### Fase 2: pedido por link ou foto

- Formulário da cliente (URL ou foto, descrição, variação e quantidade) e os campos de orçamento da irmã.
- Biblioteca de produtos, com HS sugerido pelo histórico.
- Frete interno real por loja.
- Linha nova em pedido que ainda aguarda orçamento.
- Substitutos, se a irmã ativar.
- Linhas de pré-venda num pedido próprio.
- Juntar pedidos já pagos numa caixa, se fizer falta. Isso exige decidir uma tabela de ligação entre caixa e pedido antes de construir.

Cobre as lojas que só entregam no Japão. Pode entrar junto com a fase 1 se ficar pronta antes da decisão do dinheiro.

### Fase 3: redirecionamento e automação de envio

- **Redirecionamento** (`forward`), ligado só depois do parecer:
  - verificação de identidade, se exigida;
  - guarda grátis contada da 1ª chegada, com contagem regressiva (o mercado dá de 30 a 60 dias [pesquisa]);
  - "Fechar a caixa com o que chegou" e pacote tardio como novo pedido;
  - acerto e I3 ignorando linhas `forward`;
  - valor do comprovante conferido na chegada;
  - cobrança 1 só com a taxa.
- **Ship&co**, depois do envio de teste com CPF.
- **Painel como PWA**, com Web Push e o resumo das 8h.
- **Rastreio automático.**

### Fase 4: expansão medida

- **Destinos:** Ásia (zonas 1 e 2), EUA (com imposto pago antes) e UE (com PID e Zonos; Alemanha bloqueada).
- **Pagamento:** cartão salvo para a 2ª cobrança.
- **Confiança e contato:** avaliações verificáveis e WhatsApp.
- **Loja:** pagamento imediato na vitrine, se os dados mostrarem pouca falta de estoque, e edição de produtos no painel.

### Fora deste desenho

- Telas do caminho loja → cliente (só o modelo fica pronto).
- Robô de checkout.
- Chat ao vivo.
- App nativo.
- Dois provedores ao mesmo tempo.
- Armazenagem cobrada por volume.
- Rastreio por agregador pago.

## 19. Decisões provisórias

Até a confirmação, vale o padrão. Os números são citados no texto.

| #   | Decisão                                           | Padrão adotado                                                                                                                                                                                                                                                   | Alternativas                                                                                                                          | Quem confirma                                           |
| --- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 1   | Cobrança em duas etapas                           | 1ª depois do orçamento (produtos + frete interno + taxa); 2ª depois de pesar (EMS + seguro)                                                                                                                                                                      | Uma cobrança com frete estimado e acerto depois; cartão salvo na 1ª                                                                   | Irmã (o usuário acredita que é assim)                   |
| 2   | Quem recebe o dinheiro e qual provedor            | Um provedor, atrás de `PaymentProvider`; decisão com contador antes do lançamento da fase 1                                                                                                                                                                      | Familiar no Brasil + Mercado Pago (+ Wise); irmã + Stripe Japão (Pix só via KOMOJU, se confirmada)                                    | Usuário, irmã, familiar, contadores                     |
| 3   | Ponte manual                                      | Não cobrar sem provedor                                                                                                                                                                                                                                          | Adaptador `manual` por prazo definido, com conferência pelo extrato                                                                   | Usuário e irmã                                          |
| 4   | Pix é indispensável?                              | Medir com a irmã o que as clientes usam                                                                                                                                                                                                                          | Só cartão internacional (IOF + 2% a 4% de conversão)                                                                                  | Irmã; KOMOJU por escrito                                |
| 5   | Países no lançamento                              | Só o Brasil; os outros "sob consulta"                                                                                                                                                                                                                            | Ásia; EUA (DDP); UE (PID, Zonos)                                                                                                      | Usuário e irmã                                          |
| 6   | Cancelamento e arrependimento                     | Cancelamento com devolução integral até a compra começar; depois, ocorrência; a regra pós-entrega fica com o advogado                                                                                                                                            | Desistência em 7 dias com devolução total; regra por serviço                                                                          | Advogado brasileiro (e japonês, se Stripe Japão) e irmã |
| 7   | Redirecionamento e lei contra lavagem de dinheiro | Fora do lançamento; o pedido por link cobre o serviço                                                                                                                                                                                                            | Lançar com verificação de identidade                                                                                                  | Especialista japonês e irmã                             |
| 8   | Tolerância, "nunca paga mais" e margem            | 5% absorvidos; acima disso, falta, ou "Comprar e absorver"; margem opcional desligada                                                                                                                                                                            | Tolerância 0% ou em ienes; margem ligada por padrão                                                                                   | Irmã                                                    |
| 9   | "Tudo ou nada"                                    | Oferecer só em pedido de uma loja, com "Tem tudo?"                                                                                                                                                                                                               | Não oferecer                                                                                                                          | Irmã                                                    |
| 10  | Substitutos                                       | Desligados                                                                                                                                                                                                                                                       | Sugestão caso a caso; nunca                                                                                                           | Irmã                                                    |
| 11  | Quem fica com a unidade quando falta              | Ordem de pagamento, escrita nos termos                                                                                                                                                                                                                           | A irmã escolhe; dividir                                                                                                               | Irmã                                                    |
| 12  | Esperar o repasse antes de comprar                | Comprar logo depois da confirmação                                                                                                                                                                                                                               | Esperar o dinheiro, com prazo exibido maior                                                                                           | Irmã                                                    |
| 13  | Frete interno                                     | ¥500 na vitrine; real por loja no link                                                                                                                                                                                                                           | Fixo sempre; real sempre                                                                                                              | Irmã                                                    |
| 14  | Prazos publicados e janela das fotos              | Só o que a irmã confirmar; sugestões: resposta em 1 dia útil, orçamento em 24 h, postagem em 1 a 2 dias úteis, fotos em 24 h                                                                                                                                     | Janela única de 48 h; sem janela                                                                                                      | Irmã                                                    |
| 15  | Validade do orçamento, renovação e câmbio         | 72 h, sem passar da validade do câmbio; renovação automática até 30 dias, só com preço de etiqueta igual e conferido há até 14 dias; câmbio manual com trava                                                                                                     | Tudo volta para a irmã; câmbio automático                                                                                             | Irmã                                                    |
| 16  | 2ª cobrança e caixa parada                        | 7 dias (mínimo 3); "caixa parada" aos 30 dias do fechamento, com devolução dos produtos menos os custos                                                                                                                                                          | 3 ou 14 dias; armazenagem cobrada; doação depois de aviso                                                                             | Irmã e advogado                                         |
| 17  | Peso corrigido depois do frete pago               | A loja absorve                                                                                                                                                                                                                                                   | Cobrança de ajuste com aceite                                                                                                         | Irmã                                                    |
| 18  | Imposto não pago e caixa devolvida                | Política aceita no 1º pagamento: reenviar com novo frete, ou reembolsar os produtos menos os custos                                                                                                                                                              | Reter a taxa; só reenvio                                                                                                              | Irmã e advogado                                         |
| 19  | Reclamação e seguro                               | "Reportar problema" até 7 dias depois da entrega, sem limitar direitos; seguro pelo valor da caixa                                                                                                                                                               | 14 dias; seguro opcional                                                                                                              | Irmã (e advogado)                                       |
| 20  | Base do imposto e valor declarado                 | Declarar os produtos pelo que a cliente pagou; faixa do imposto com piso sem taxa e frete interno, e teto com                                                                                                                                                    | Ratear taxa e frete interno na declaração                                                                                             | Contador ou despachante                                 |
| 21  | Ferramenta de etiqueta                            | Ficha com "Copiar" na fase 1; Ship&co depois de um teste                                                                                                                                                                                                         | Ship&co desde o início; CSV do My Page                                                                                                | Irmã                                                    |
| 22  | Canais de aviso e domínio                         | E-mail na v1; Web Push na fase 3; WhatsApp só depois de medir; domínio em nome de quem recebe o dinheiro                                                                                                                                                         | WhatsApp com número dedicado                                                                                                          | Usuário e irmã                                          |
| 23  | Atendimento                                       | Conversa assíncrona por pedido e geral                                                                                                                                                                                                                           | Widget de chat de terceiros                                                                                                           | Usuário (pediu "chat") e irmã                           |
| 24  | Quando pedir dados e confirmar o e-mail           | Endereço e CPF no passo 2 do 1º pagamento; e-mail confirmado antes de pagar; até 3 pedidos aguardando orçamento                                                                                                                                                  | Dados no envio do pedido; confirmação no cadastro                                                                                     | Usuário                                                 |
| 25  | Itens restritos                                   | Proibidos inativos; checklist no link; colírios e remédios bloqueados; protetor solar conferido um a um                                                                                                                                                          | Tirar do catálogo; regras por destino já                                                                                              | Irmã                                                    |
| 26  | Aparelhos com bateria                             | "Sob consulta" até a regra ser confirmada; se voltar, só pedido sozinho                                                                                                                                                                                          | Manter; tirar                                                                                                                         | Irmã (e Stripe, se for o provedor)                      |
| 27  | Dados de quem vende                               | Página "Quem vende" atendendo ao Decreto 7.962 e ao 特商法                                                                                                                                                                                                       | Escritório virtual; "informado quando pedido"                                                                                         | Irmã e advogado                                         |
| 28  | Região dos provedores                             | Preferir a UE quando o custo for parecido; listar na política                                                                                                                                                                                                    | EUA com cláusulas e DPA                                                                                                               | Usuário                                                 |
| 29  | Retenção                                          | Registro fiscal por cerca de 7 anos; fotos e conversas por 12 meses depois da entrega                                                                                                                                                                            | 90 dias; 5 anos                                                                                                                       | Usuário, contador e advogado                            |
| 30  | Ferramentas de teste e foto                       | `node --test`; foto reprocessada no navegador                                                                                                                                                                                                                    | Vitest; sharp                                                                                                                         | Usuário                                                 |
| 31  | Caminho loja → cliente                            | Só o modelo de dados                                                                                                                                                                                                                                             | Telas agora                                                                                                                           | Usuário                                                 |
| 32  | Taxa em pedido misto ou juntado                   | ¥1.500 por pedido, mantida ao juntar                                                                                                                                                                                                                             | Por caixa; adicional por pacote                                                                                                       | Irmã                                                    |
| 33  | Telefone da destinatária                          | Só se o My Page exigir                                                                                                                                                                                                                                           | Sempre; nunca                                                                                                                         | Irmã (na 1ª etiqueta)                                   |
| 34  | Orçamento obrigatório na vitrine                  | Obrigatório, em lote                                                                                                                                                                                                                                             | Cobrar na hora o que tem preço de etiqueta, depois de medir as faltas                                                                 | Irmã e usuário                                          |
| 35  | Desistência depois da entrega                     | Devolução integral das duas cobranças com retorno do produto                                                                                                                                                                                                     | Reembolso sem retorno para item barato; regra por serviço                                                                             | Advogado e irmã                                         |
| 36  | Compra online atrasada                            | Ocorrência aos 5 dias úteis; padrão: esperar até um limite e depois enviar sem o item                                                                                                                                                                            | Outro prazo                                                                                                                           | Irmã                                                    |
| 37  | Item errado entregue pela loja                    | Padrão "devolver o valor", com 48 h para a cliente                                                                                                                                                                                                               | Trocar como padrão                                                                                                                    | Irmã                                                    |
| 38  | Extravio                                          | Reembolsar antes da indenização                                                                                                                                                                                                                                  | Esperar a indenização                                                                                                                 | Irmã                                                    |
| 39  | Peso máximo do pedido                             | 25 kg estimados no carrinho                                                                                                                                                                                                                                      | Outro limite                                                                                                                          | Irmã                                                    |
| 40  | Pausa e papel de atendimento                      | Pausa na fase 1; papel `support` opcional                                                                                                                                                                                                                        | Sem pausa; sem `support`                                                                                                              | Usuário e irmã                                          |
| 41  | Pagamento feito fora do site                      | Devolver e pedir o pagamento pelo site                                                                                                                                                                                                                           | Registrar com comprovante (tentativa `manual`)                                                                                        | Irmã                                                    |
| 42  | Lançamento                                        | Decidido em 23/11: antes de qualquer lançamento, uma demonstração para a irmã (rotas `/demo`, dados de exemplo, sem pagamento real). Depois, a fase 0 como preparação interna, e o primeiro lançamento público é a fase 1 inteira, no lugar da página do muse.ai | Publicar a fase 0 antes, com o fluxo do direct, o que exige hospedagem, domínio, backup, política de privacidade e o caminho `legacy` | Usuário                                                 |
| 43  | Preço por meio de pagamento                       | Preço único para Pix e cartão, com as taxas do provedor absorvidas; sem parcelamento na v1                                                                                                                                                                       | Desconto no Pix; repassar a taxa do cartão; parcelamento                                                                              | Usuário e irmã                                          |

## 20. Decisões que tomei

Estas são decisões minhas, de quem desenha. Confira ao ler:

1. **Caminho 1**, porque o usuário delegou a escolha (seção 4).
2. **Correções da revisão de falhas**, todas incorporadas: quantidade perdida por linha; contestação como ocorrência que bloqueia devoluções; mecanismo de desistência em 7 dias; nova cobrança do frete e caixa parada; "Não achei nesta visita" separado de "Desistir de procurar"; "Comprar e absorver" e margem opcional; ocorrências de item errado e de compra atrasada; extravio com saída para `cancelled`; reenvio pago pela loja quando a culpa é dela; chaves naturais nas devoluções e concessão do ciclo de tarefas no banco; regra única de câmbio; pausa; e-mail com confirmação de entrega e prioridade; só o código antes de confirmar o e-mail; aparelho com lítio "sob consulta"; limite de peso no carrinho; endereço corrigível até a etiqueta; aviso contra golpe; contador de sobras.
3. **Troca de tabela:** em vez de encurtar a validade da 2ª cobrança, quem paga dentro da validade tem o preço garantido e a loja absorve a diferença. Fica mais simples para a cliente; o custo é raro e pequeno.
4. **Juntar pedidos na v1**, só para pedidos não pagos: as linhas passam para um pedido, e o outro é cancelado. Assim, uma caixa continua sendo um pedido. Juntar pedidos pagos fica para a fase 2.
5. **Desistência depois da entrega** não muda o estado do pedido: ele continua `delivered`, e a resolução fica na ocorrência. Isso evita estados novos para um caso raro.
6. **"Concluir visita"** exige o total do recibo, e a foto é opcional, para equilibrar conferência e atrito.
7. **Sobras** viram linhas de `purchase_items` sem pedido, em vez de um módulo de estoque.
8. **Nomes** de colunas e estados em inglês, como o código atual; textos para a cliente em português.
9. **Peso:** as faixas atuais funcionam como teto, e a estimativa aparece como "até ¥X". O peso medido é opcional e entra produto a produto. O alerta de peso compara com 1,2 vez e 0,2 vez o estimado, e não com 0,5 a 2, que dispararia em quase toda caixa.
10. **E-mail na fase 0:** fica atrás de uma interface, com um adaptador que só registra. O Resend entra junto com o domínio, e o backup antes do primeiro lançamento público. Assim, a fase 0 não depende de nenhuma decisão.
11. **Troca de tabela genérica:** a estimativa dupla e o cartão "Postar antes da troca" só aparecem quando há uma tabela futura cadastrada. Se o lançamento for depois de 01/02/2027, eles simplesmente não aparecem.
12. **Caminho `legacy`:** só existe se a fase 0 for publicada antes da fase 1.

## 21. O que fica para quem constrói

- **Estrutura do código:** organização de arquivos e módulos, nomes de funções e divisão das migrações, dentro das regras da seção 17.
- **Textos de interface:** microcópia no tom atual, acolhedor, em primeira pessoa da irmã, sem prometer o que a política não garante.
- **Constantes técnicas:** intervalos de nova tentativa e de consulta, tamanhos máximos de foto e o valor de `BODY_SIZE_LIMIT`.
- **SDK do provedor:** detalhes de integração, depois da decisão 2. O `fake` precisa simular confirmação, expiração, pagamento em dobro, devolução que falha e contestação.
- **Valores padrão de HS e nome em inglês por categoria:** conferir com a irmã na primeira etiqueta real.
- **Tamanhos e taras de caixa:** medir as caixas que a irmã usa.
- **Hook de inicialização do servidor** no SvelteKit 3 instalado, e como o processo roda em produção (um processo só, por causa do ciclo de tarefas).
- **Hospedagem, domínio e backup:** escolher dentro das restrições de região (provisório 28).

## 22. Fontes principais

A pesquisa completa, com as checagens, foi feita em 17/11/2026. Fontes principais:

- **Mercado de compra assistida:** FROM JAPAN (guia de cobranças, 02/10/2026) https://fromjapan.freshdesk.com/en/support/solutions/articles/154000249088 · Buyee (preço e estoque) https://faq.buyee.jp/article/20?lang=en · Japan Rabbit (cancelamento) https://help.japanrabbit.com/en/articles/5299265
- **Japan Post:**
  - EMS para o Brasil: https://www.post.japanpost.jp/cgi-kokusai/country.php?cid=31
  - tabela atual: https://www.post.japanpost.jp/send/oversea/charge/list-ems/all_en.html
  - tabela de 01/02/2027: https://www.post.japanpost.jp/service/send/oversea/information/fee_revision_2027/
  - seguro: https://www.post.japanpost.jp/service/send/oversea/list/delivery/ems/damage_en.html
  - proibidos: https://www.post.japanpost.jp/service/send/oversea/attention/restriction/
  - condições do Brasil (HS, lítio): https://www.post.japanpost.jp/cgi-kokusai/country_hikaku_print.php?cid=31&kbn=7
  - CPF: https://www.post.japanpost.jp/service/send/oversea/information/2024/0326_01.html
  - My Page em lote: https://www.post.japanpost.jp/question/oversea/mypage/046.html
  - EUA: https://www.post.japanpost.jp/service/send/oversea/information/2026/1014_01_en.html
- **Ship&co:** https://developer.shipandco.com/en
- **Receita Federal (tributação de remessas):** https://www.gov.br/receitafederal/pt-br/assuntos/aduana-e-comercio-exterior/manuais/remessas-postal-e-expressa/topicos/tributacao · **Correios (pagamento):** https://www.correios.com.br/receber/encomenda/internacional/internacional
- **Pagamentos:** Stripe Pix https://docs.stripe.com/payments/pix · Mercado Pago (notificações) https://www.mercadopago.com.br/developers/pt/docs/checkout-pro-orders/notifications · Stripe Adaptive Pricing https://docs.stripe.com/payments/currencies/localize-prices/adaptive-pricing · KOMOJU Pix https://en.komoju.com/payment-methods/south-america/pix/
- **Leis:** CDC https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm · Decreto 7.962 https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/decreto/d7962.htm · STJ (foro estrangeiro) https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2025/17072025-Foro-estrangeiro-em-contrato-de-adesao-pode-ser-nulo-se-comprometer-acesso-do-consumidor-a-Justica.aspx · 特商法 https://www.no-trouble.caa.go.jp/what/mailorder/ · ANPD (transferência) https://www.gov.br/anpd/pt-br/assuntos/assuntos-internacionais/transferencia-internacional-de-dados · PPC (APPI) https://www.ppc.go.jp/all_faq_index/faq1-q12-1/
- **E-mail e segurança:** Resend (idempotência) https://resend.com/docs/dashboard/emails/idempotency-keys · Google (remetentes) https://support.google.com/a/answer/81126 · OWASP ASVS 5.0 https://github.com/OWASP/ASVS/blob/master/5.0/en/0x15-V6-Authentication.md · OWASP (armazenamento de senha) https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html
