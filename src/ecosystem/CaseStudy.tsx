import { ArrowRight } from 'lucide-react'
import { useLanguage } from './language'

export default function CaseStudy() {
  const { t } = useLanguage()
  const narrative = [
    [t('O problema e a oportunidade', 'Problem and opportunity'),
      t('Barreiras urbanas podem reduzir a previsibilidade do delivery. O projeto compara a arquitetura de serviços multimodais com uma hipótese mais direta: coletar a carga no restaurante e concluir a entrega em um local de recebimento elegível.', 'Urban barriers can make delivery less predictable. The project compares multimodal services with a direct architecture hypothesis: collect at the restaurant and deliver to an eligible receiving location.'),
      t('O discovery foi documental. A pesquisa primária, a viabilidade operacional e os impactos sobre trabalhadores permanecem abertos.', 'Discovery relied on desk research. Primary research, operational feasibility and workforce effects remain open.')],
    [t('Estratégia e desenho do serviço', 'Strategy and service design'),
      t('O serviço precisa demonstrar prontidão da estação, consentimento informado e segurança no recebimento. A seleção de endereço limita a oferta aérea. O restaurante valida a embalagem, enquanto a operação registra coleta, transporte e liberação.', 'The service must make station readiness, informed consent and safe receipt visible. The address gates aerial delivery. The restaurant validates packaging while operations records pickup, transit and release.'),
      t('Antes da coleta, o consumidor pode aceitar entrega convencional como alternativa explícita. Após a coleta, o foco é recuperação supervisionada e reembolso simulado quando solicitado.', 'Before pickup, the consumer can explicitly accept conventional delivery as an alternative. After pickup, the flow prioritizes supervised recovery and simulated refunds when requested.')],
    [t('Design to code e decisões de arquitetura', 'Design to code and architecture decisions'),
      t('React e TypeScript compartilham regras de domínio. Os eventos têm identificador, ator, versão e horário. A atualização é persistida por origem no navegador e outras abas recebem o estado. Esse recorte permite testar a coordenação do serviço sem contas, APIs ou infraestrutura de voo.', 'React and TypeScript share domain rules. Events have an ID, actor, version and timestamp. Updates persist by browser origin and propagate to other tabs. This setup lets reviewers test service coordination without accounts, APIs or flight infrastructure.'),
      t('Componentes de status combinam sinal visual e texto. O mapa é esquemático, com contexto textual. O histórico fornece rastreabilidade em cada pedido.', 'Status components combine visual and text cues. Maps are schematic, with text context. The history makes each order traceable.')],
    [t('Validação, aprendizados e próximos passos', 'Validation, learnings and next steps'),
      t('Testes automatizados exercitam a integração, o bloqueio de ações incompatíveis e o recebimento explícito. Inspeção visual, teclado e axe complementam o teste de fluxo. A transição entre liberação e confirmação de recebimento é um ponto central de compreensão para investigar com participantes.', 'Automated tests exercise integration, invalid-action blocking and explicit receipt. Visual, keyboard and axe checks complement flow testing. The difference between release and receipt confirmation is a key point to validate with participants.'),
      t('Ainda é necessário testar com consumidores, restaurantes, profissionais de logística e pessoas com necessidades de acessibilidade. Áreas elegíveis, segurança, políticas comerciais e efeitos no trabalho seguem como hipóteses.', 'Further testing should involve consumers, restaurants, logistics professionals and people with access needs. Eligible areas, safety, commercial policy and workforce effects remain hypotheses.')],
  ]
  return <article className="eco-case">
    <header className="eco-hero">
      <div><p className="eco-kicker">Tricia Linewberg · Product Design</p><h1>Designing the Future of Urban Delivery</h1>
        <p>Direct Drone Delivery — Restaurant to Consumer</p>
        <a className="eco-primary" href="/?demo=ecosystem">{t('Experimentar o ecossistema', 'Explore the ecosystem')} <ArrowRight /></a></div>
      <img src="/portfolio/cover.webp" alt="" />
    </header>
    <section className="eco-section"><h2>{t('Visão do projeto', 'Project overview')}</h2>
      <p>{t('iFood Drone é um conceito independente de Product Design. Tricia Linewberg definiu a direção de entrega direta e o escopo do ecossistema. Ferramentas de IA apoiaram a prototipagem, implementação e documentação. O trabalho explora Product Strategy, Service Design, UX/UI, Design Systems e Design to Code.', 'iFood Drone is an independent product design concept. Tricia Linewberg defined the direct delivery direction and ecosystem scope. AI tools supported prototyping, implementation and documentation. The work explores product strategy, service design, UX/UI, design systems and design to code.')}</p>
    </section>
    {narrative.slice(0, 2).map(([title, first, second]) => <section className="eco-section" key={title}><h2>{title}</h2><p>{first}</p><p>{second}</p></section>)}
    <section className="eco-section">
      <h2>{t('Onde está a diferença', 'Where the service differs')}</h2>
      <div className="eco-entry-grid">
        <div className="eco-panel"><h3>{t('Benchmark multimodal', 'Multimodal benchmark')}</h3>
          <p>{t('O voo cobre um trecho. A jornada inclui transferência para outra etapa logística.', 'The flight covers one segment. The journey includes a handoff to another logistics leg.')}</p>
          <a className="eco-text-link" href="https://speedbird.aero/pt/artigos/speedbird-aero-e-ifood-lancam-nova-rota-de-entrega-por-drones-em-sao-paulo">{t('Referência de mercado', 'Market reference')}</a>
        </div>
        <div className="eco-panel"><h3>{t('Hipótese de entrega direta', 'Direct delivery hypothesis')}</h3>
          <p>{t('O restaurante disponibiliza a carga. O voo liga a estação ao ponto de recebimento elegível do consumidor.', 'The restaurant stages the package. The flight connects the station directly to the consumer’s eligible receiving point.')}</p>
        </div>
      </div>
    </section>
    <section className="eco-section"><h2>{t('Três interfaces, um pedido', 'Three interfaces, one order')}</h2>
      <ol className="eco-guide">
        <li><strong>Consumer App</strong> — {t('Escolher, consentir e acompanhar.', 'Choose, consent and track.')}</li>
        <li><strong>Restaurant Partner Portal</strong> — {t('Preparar, lacrar, identificar e disponibilizar.', 'Prepare, seal, label and make available.')}</li>
        <li><strong>Drone Operations Center</strong> — {t('Registrar coleta, monitorar e liberar para recebimento.', 'Record pickup, monitor and release for receipt.')}</li>
        <li><strong>Consumer App</strong> — {t('Confirmar recebimento e avaliar.', 'Confirm receipt and rate the experience.')}</li>
      </ol>
      <div className="eco-entry-grid">
        {([['consumer', 'Consumer App'], ['restaurant', 'Restaurant Partner Portal'], ['operations', 'Drone Operations Center']] as const).map(([route, title]) =>
          <figure key={route}><a href={`/?demo=${route}`}><img src={`/portfolio/${route}.webp`} alt={t(`Captura do ${title}`, `${title} screenshot`)} loading="lazy" width={900} height={600} /></a><figcaption>{title}</figcaption></figure>)}
      </div>
    </section>
    {narrative.slice(2).map(([title, first, second]) => <section className="eco-section" key={title}><h2>{title}</h2><p>{first}</p><p>{second}</p></section>)}
    <div className="eco-inline"><a className="eco-text-link" href="/?demo=design">Design System <ArrowRight /></a>
      <a className="eco-text-link" href="https://github.com/tricialinewberg/ifood-drone-conceito">GitHub <ArrowRight /></a></div>
  </article>
}
