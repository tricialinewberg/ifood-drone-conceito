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

## Product ecosystem

The original landing is at `/`. All prototype routes use the same origin and work on refresh.

| Experience | Route |
| --- | --- |
| Guided demonstration | `/?demo=ecosystem` |
| Consumer | `/?demo=consumer` |
| Restaurant partner | `/?demo=restaurant` |
| Operations | `/?demo=operations` |
| Design System | `/?demo=design` |
| Case Study | `/?demo=case` |

Choose **Casa Jardim** and place an aerial order. Open the restaurant and operations views in the same browser. In the restaurant, start preparation, complete the checklist and make the package available. In operations, record pickup, transit and safe release. Return to Consumer to confirm receipt. PT-BR is the default and English is available from the language selector. The demo uses synthetic data stored in the current browser and can be reset from the ecosystem hub.

```sh
npm run storybook
npm run build-storybook
```

Additional engines can be selected with `TEST_BROWSER=firefox` or `TEST_BROWSER=webkit` after installing the corresponding Playwright browser and host dependencies.

- [Restaurant Partner](docs/06-restaurant-partner-experience.md) · [Operations](docs/07-operations-center.md) · [Design System and handoff](docs/08-design-system.md)
- [Architecture](docs/09-technical-architecture.md) · [Accessibility](docs/10-accessibility.md) · [Quality Assurance](docs/11-quality-assurance.md)
- [Validation plan](docs/12-usability-validation.md) · [Case Study](docs/13-case-study.md) · [Portfolio integration and credits](docs/14-portfolio-integration.md)
- [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md)
