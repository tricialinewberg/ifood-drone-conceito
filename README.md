# ifood-drone-conceito
Conceito - Não é real. 
Este projeto apresenta uma proposta fictícia de experiência de entrega por drones, desenvolvida de forma independente para fins de estudo e portfólio em UX/UI e Product Design. Não é um produto ou serviço real do iFood e não possui vínculo, parceria, autorização, patrocínio ou endosso da empresa. A marca e os elementos de identidade visual pertencem aos seus respectivos titulares.

## Executar

Requisitos do projeto: Node.js 22.12+ ou 24 e npm. A entrega foi verificada com Node.js 24 no Codex Cloud.

```sh
npm ci
npm run dev
```

Abra `/` para ver a landing page e use **Testar protótipo** ou acesse diretamente `/?demo=consumer`. Escolha **Casa Jardim** para testar a entrega aérea ou **Edifício Centro** para verificar a indisponibilidade. Após a confirmação, expanda **Controles da simulação** para avançar o pedido ou simular uma interrupção.

```sh
npm run build
npm run lint
npx playwright install chromium
npm test
```

Em um ambiente com Chromium instalado, informe o caminho do executável com `PLAYWRIGHT_CHROMIUM_EXECUTABLE=/caminho/para/chromium npm test`. O Playwright inicia o servidor de teste e grava as capturas em `test-results/`.

## Documentação

- [Discovery](docs/01-discovery.md)
- [Product Strategy](docs/02-product-strategy.md)
- [Service Blueprint](docs/03-service-blueprint.md)
- [UX Architecture](docs/04-ux-architecture.md)
- [Consumer Experience, testes e evidências](docs/05-consumer-experience.md)
