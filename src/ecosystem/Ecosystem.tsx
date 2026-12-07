import { useEffect, useState } from 'react'
import { ArrowRight, BookOpen, Drone, Grid2X2, ShoppingBag, Store } from 'lucide-react'
import Portal from './Portal'
import CaseStudy from './CaseStudy'
import DesignSystem from './DesignSystem'
import { useLanguage } from './language'
import { Navigation } from './navigation'
import { resetWorkspace } from './store'
import { Alert } from './ui'

function Hub() {
  const { t } = useLanguage()
  const [confirm, setConfirm] = useState(false)
  const [feedback, setFeedback] = useState<'done' | 'error'>()
  const roles = [
    ['consumer', '01', 'Consumer App', t('Faça seu pedido', 'Place your order'), t('Escolha os produtos, confirme a entrega aérea e acompanhe até o recebimento.', 'Choose products, confirm aerial delivery and track it until receipt.'), ShoppingBag],
    ['restaurant', '02', 'Restaurant Partner Portal', t('Prepare e disponibilize', 'Prepare and stage'), t('Gerencie o pedido, valide a embalagem e disponibilize a carga na estação.', 'Manage the order, validate packaging and stage the package.'), Store],
    ['operations', '03', 'Drone Operations Center', t('Coordene a entrega', 'Coordinate delivery'), t('Registre eventos simulados de coleta, transporte, liberação e recuperação.', 'Record simulated pickup, transit, release and recovery events.'), Drone],
  ] as const
  return <>
    <section className="eco-hero eco-launch-hero">
      <div><p className="eco-kicker">{t('PRODUCT DESIGN · CONCEITO INDEPENDENTE', 'PRODUCT DESIGN · INDEPENDENT CONCEPT')}</p>
        <h1>Direct Drone Delivery</h1><p>{t('Uma entrega direta pelo ar, do restaurante ao ponto de recebimento. Três experiências conectadas por um único pedido.', 'From restaurant to an eligible receiving point, by air. Explore a service concept connecting three experiences through one order.')}</p>
        <div className="eco-launch-actions"><a className="eco-primary" href="/?demo=consumer">{t('Iniciar experiência', 'Start experience')} <ArrowRight /></a>
        <a className="eco-launch-secondary" href="#guia">{t('Como testar', 'How to explore')}</a></div>
        <small>{t('Por Tricia Linewberg · Sem pagamentos ou voos reais', 'By Tricia Linewberg · No real payments or flights')}</small></div>
      <img src="/portfolio/cover.webp" alt="" />
    </section>
    <section className="eco-section"><div className="eco-launch-heading"><p className="eco-kicker">{t('TRÊS PERSPECTIVAS · UM PEDIDO', 'THREE PERSPECTIVES · ONE ORDER')}</p><h2>{t('Escolha sua experiência', 'Choose your experience')}</h2><p>{t('As três interfaces compartilham os mesmos dados simulados neste navegador.', 'All three interfaces share the same simulated data in this browser.')}</p></div>
      <div className="eco-entry-grid eco-role-grid">{roles.map(([route, number, title, subtitle, description, Icon]) =>
        <a className="eco-panel eco-entry eco-role-card" key={route} href={`/?demo=${route}`}><div className="eco-role-top"><Icon /><span>{number} / 03</span></div>{route === 'consumer' ? <div className="eco-consumer-preview" aria-hidden="true"><div className="eco-preview-phone eco-preview-menu"><div className="eco-preview-brand">Casa do Sabor</div><img src="/images/menu/burger.jpg" alt="" loading="lazy" /><strong>{t('Burger da Casa', 'House burger')}</strong><span>R$ 32,90</span><div className="eco-preview-pill">{t('Ver sacola', 'View bag')}</div></div><div className="eco-preview-phone eco-preview-tracking"><div className="eco-preview-brand">{t('Acompanhar pedido', 'Track order')}</div><strong>{t('Em transporte aéreo', 'In aerial transit')}</strong><div className="eco-preview-map"><span className="eco-preview-river" /><span className="eco-preview-route" /><Drone /></div><small>{t('Histórico da entrega', 'Delivery history')}</small><div className="eco-preview-step">{t('Pedido confirmado', 'Order confirmed')}</div><div className="eco-preview-step">{t('Pedido coletado', 'Order collected')}</div><div className="eco-preview-step eco-preview-current">{t('Em transporte aéreo', 'In aerial transit')}</div></div></div> : <img src={`/portfolio/${route}.webp`} alt="" loading="lazy" width={900} height={600} />}<div className="eco-role-copy"><p className="eco-kicker">{title}</p><h3>{subtitle}</h3><p>{description}</p><span className="eco-role-cta">{t('Abrir experiência', 'Open experience')} <ArrowRight /></span></div></a>)}</div>
    </section>
    <section className="eco-section"><h2>{t('Por trás do produto', 'Behind the product')}</h2>
      <div className="eco-entry-grid eco-resource-grid"><a className="eco-panel eco-entry" href="/?demo=case"><BookOpen /><h3>Case Study</h3><p>{t('Estratégia, decisões de design e evidências de validação.', 'Strategy, design decisions and validation evidence.')}</p></a>
      <a className="eco-panel eco-entry" href="https://www.figma.com/design/m3vodx4bw6YMFY6prJYRWi"><Grid2X2 /><h3>Figma</h3><p>{t('Arquivo de design em construção.', 'Design file in progress.')}</p></a>
      <a className="eco-panel eco-entry" href="/?demo=design"><Grid2X2 /><h3>{t('Biblioteca web', 'Web library')}</h3><p>{t('Tokens e componentes implementados em React.', 'Tokens and components implemented in React.')}</p></a></div>
    </section>
    <section className="eco-panel eco-section" id="guia"><h2>{t('Demonstração guiada', 'Guided demo')}</h2>
      <ol className="eco-guide">
        <li><a href="/?demo=consumer">Consumer App</a> — {t('Escolha Casa Jardim, adicione um item e confirme a entrega aérea.', 'Choose Casa Jardim, add an item and confirm aerial delivery.')}</li>
        <li><a href="/?demo=restaurant">Restaurant Partner Portal</a> — {t('Abra o mesmo pedido, inicie o preparo, marque o checklist e disponibilize a carga.', 'Open the same order, start preparation, complete the checklist and make the package available.')}</li>
        <li><a href="/?demo=operations">Drone Operations Center</a> — {t('Registre coleta, transporte e liberação segura. Para testar recuperação, registre um incidente.', 'Record pickup, transport and safe release. To explore recovery, report an incident.')}</li>
        <li><a href="/?demo=consumer">Consumer App</a> — {t('Confirme o recebimento e volte aos portais para consultar a conclusão.', 'Confirm receipt and return to the portals to see completion.')}</li>
      </ol>
      <p>{t('Use o mesmo navegador e a mesma origem. Você pode abrir uma aba para cada papel.', 'Use the same browser and origin. You can open a tab for each role.')}</p>
    </section>
    <section className="eco-section"><h2>{t('Dados da demonstração', 'Demo data')}</h2>
      {confirm ? <div className="eco-inline"><p>{t('Apagar todos os pedidos sintéticos deste navegador?', 'Clear all synthetic orders from this browser?')}</p>
        <button onClick={async () => { setFeedback(await resetWorkspace() ? 'done' : 'error'); setConfirm(false) }}>{t('Confirmar reinicialização', 'Confirm reset')}</button>
        <button onClick={() => setConfirm(false)}>{t('Voltar', 'Go back')}</button></div>
        : <button onClick={() => setConfirm(true)}>{t('Reiniciar ecossistema', 'Reset ecosystem')}</button>}
      {feedback === 'done' && <p role="status">{t('Demonstração reinicializada.', 'Demo reset.')}</p>}
      {feedback === 'error' && <Alert>{t('Falha ao limpar os dados locais.', 'Could not clear local data.')}</Alert>}
    </section>
  </>
}

export default function Ecosystem({ route }: { route: string }) {
  const { locale, t } = useLanguage()
  useEffect(() => { document.documentElement.lang = locale }, [locale])
  return <div className="eco"><Navigation active={route} /><main id="eco-main" tabIndex={-1} className="eco-main">
    {route === 'restaurant' || route === 'operations' ? <Portal operations={route === 'operations'} />
      : route === 'design' ? <DesignSystem /> : route === 'case' ? <CaseStudy /> : <Hub />}
  </main><footer className="eco-footer">{t('Conceito independente de Tricia Linewberg. Sem vínculo ou endosso do iFood. Dados sintéticos.', 'Independent concept by Tricia Linewberg. No iFood affiliation or endorsement. Synthetic data.')}</footer></div>
}
