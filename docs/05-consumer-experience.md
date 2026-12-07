# Consumer Experience · iFood Drone

Protótipo independente de portfólio. A Casa do Sabor, os endereços, os preços e os eventos são fictícios. A jornada principal representa a entrega direta entre o restaurante e um local de recebimento elegível. A entrega convencional é uma escolha do consumidor no checkout ou uma opção de recuperação antes da coleta.

## Decisões de design

- O cardápio abre com uma fotografia do restaurante fictício, contexto da entrega aérea e acesso à consulta de endereço. A sacola fica acessível durante a escolha dos itens e reúne o pedido antes do checkout.
- A estimativa e o preço aparecem em cada modalidade. O resumo financeiro discrimina subtotal, taxa e total. O consentimento fica junto à informação de pagamento simulado.
- No acompanhamento, a previsão e o próximo passo aparecem acima do mapa esquemático. A posição do marcador muda com o estado. O histórico usa texto, ícone e marcação da etapa atual. O mapa é ilustrativo e as mesmas informações de progresso constam no texto.
- O vermelho de marca, o logotipo existente, as fotografias e os ícones Lucide mantêm continuidade visual com a landing. O layout empilha os módulos em telas estreitas e divide conteúdo e resumo em duas colunas a partir de 768 px.
- Status de elegibilidade e acompanhamento usam anúncios de atualização. Os detalhes de produto usam diálogo nativo, fechamento por Escape e retorno de foco. Os controles usam rótulos explícitos, foco visível e alvos de 44 px ou maiores nas ações principais. O estilo respeita a preferência por movimento reduzido.

## Arquitetura

| Arquivo | Responsabilidade |
| --- | --- |
| `src/demo/Consumer.tsx` | Estado da navegação, endereço, cardápio, sacola, checkout e navegação entre etapas |
| `src/demo/components.tsx` | Diálogo de detalhes, quantidade, resumo financeiro e ação de próxima etapa |
| `src/demo/Tracking.tsx` | Mapa, previsão, histórico, recebimento, recuperação, avaliação, suporte e painel de simulação |
| `src/demo/order.ts` | Cenários, catálogo, valores em centavos, validação do pedido e transições puras |
| `src/demo/consumer.css` | Tokens de cor, superfície, raio, espaçamento e sombra com escopo em `.dr-demo` |
| `tests/consumer.spec.ts` | Regras de domínio, fluxos com Chromium, regressão da landing, axe e capturas |

A integração usa a rota existente `/?demo=consumer`. A landing e suas seções seguem com os arquivos originais. O painel de simulação fica recolhido e usa a mesma máquina de estados dos portais. Pedidos confirmados são persistidos e sincronizados. Consulte a [arquitetura integrada](09-technical-architecture.md).

## Regras de negócio

1. A confirmação exige um endereço fictício conhecido, um ou dois itens e consentimento. A seleção desconhecida bloqueia as modalidades. Casa Jardim habilita drone e Edifício Centro permite apenas a modalidade convencional.
2. O limite vale para a sacola inteira. A taxa é R$ 6,90 nas duas modalidades. Alterar endereço ou modalidade invalida o consentimento. Retornar da sacola ao checkout exige consentimento novamente.
3. O simulador avança em sequência. O evento de prontidão representa embalagem e estação prontas. O evento de liberação representa disponibilidade segura no destino. Recebimento aéreo exige a confirmação de retirada pelo consumidor. A previsão aérea de 20–30 min é atualizada por etapa e suspensa durante uma interrupção.
4. Uma interrupção bloqueia o avanço e o recebimento. Antes da coleta, a troca explícita reinicia a progressão na modalidade convencional, com prazo de 45–60 min e a mesma taxa. Após a coleta, a recuperação fica com a operação simulada e o consumidor pode solicitar reembolso.
5. Cancelar encerra a entrega e inicia o processamento do reembolso simulado. Um evento separado conclui o reembolso. O pedido recebido permite avaliação de 1 a 5. Reiniciar remove o pedido, a seleção e a sacola da sessão.

## Imagens e ícones

As fotografias são ilustrativas, servidas localmente pelo protótipo e usadas sob a [licença Unsplash](https://unsplash.com/license).

| Arquivo | Origem |
| --- | --- |
| `public/images/menu/burger.jpg` | [Arquivo original no CDN Unsplash](https://images.unsplash.com/photo-1568901346375-23c9450c58cd) |
| `public/images/menu/fries.jpg` | [Arquivo original no CDN Unsplash](https://images.unsplash.com/photo-1573080496219-bb080dd4f877) |
| `public/images/menu/lemonade.jpg` | [Publicação no Unsplash](https://unsplash.com/photos/a-glass-of-lemonade-with-limes-and-limes-U4mCZiti-aM) e [arquivo original](https://images.unsplash.com/photo-1669207628957-d8343d6680fb) |

A iconografia usa [Lucide](https://lucide.dev/license). A autoria das fotos de hambúrguer e batatas não foi confirmada. Os créditos usam o identificador da imagem no CDN.

## Evidências e verificação

A rodada da versão inicial do Consumer no Codex Cloud usou Node.js 24.22.3 e Chromium 156.0.8078.79. Build e lint passaram, assim como os 13 testes Playwright. A suíte verificou elegibilidade, limite e valores da sacola, consentimento, confirmação, transições válidas e inválidas, recuperação pré e pós-coleta, cancelamento, reembolso, recebimento seguro, avaliação, suporte, reinicialização e navegação a partir da landing.

O axe-core não encontrou violações nas regras executadas nas 18 combinações de tela e largura, nem nos estados verificados de diálogo, interrupção pré-coleta e avaliação enviada. Não houve rolagem horizontal nas 18 combinações. A inspeção visual levou à exibição do endereço completo abaixo do seletor em telas estreitas. O teste com Escape orientou a correção do retorno de foco no diálogo.

Para a rodada integrada, consulte [Quality Assurance](11-quality-assurance.md). As pranchas a seguir registram a versão inicial e reúnem, da esquerda para a direita, as capturas de 320, 375, 390, 768, 1024 e 1440 px.

- [Cardápio](evidence/cardapio.webp)
- [Checkout](evidence/checkout.webp)
- [Rastreamento em trânsito](evidence/rastreamento.webp)

## Limitações e pendências

A sacola anterior à confirmação fica em memória. Elegibilidade, capacidade e confirmações de segurança usam cenários fictícios. O pedido confirmado tem histórico versionado e seus eventos são compartilhados com os portais via armazenamento local. Geolocalização, pagamentos, suporte externo e controle de aeronaves estão fora do protótipo.

As verificações automatizadas cobrem critérios detectáveis pelo axe e interações específicas de teclado. A validação de acessibilidade ainda requer leitores de tela, outros motores de navegador e avaliação manual mais ampla. Segurança operacional, critérios reais de elegibilidade, política comercial, compreensão da experiência e efeitos na força de trabalho permanecem hipóteses para pesquisa e validação.
