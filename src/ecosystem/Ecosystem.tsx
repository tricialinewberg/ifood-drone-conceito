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
  const links = [
    ['consumer', 'Consumer App', t('Monte um pedido, acompanhe a rota e confirme o recebimento.', 'Place an order, follow its route and confirm receipt.'), ShoppingBag],
    ['restaurant', 'Restaurant Partner Portal', t('Prepare o pedido, valide a carga e disponibilize a coleta.', 'Prepare the order, validate the package and make it available for pickup.'), Store],
    ['operations', 'Drone Operations Center', t('Registre a coleta, o progresso e a resolução de ocorrências.', 'Record pickup, progress and incident recovery.'), Drone],
    ['design', 'Design System', t('Explore tokens e componentes aplicados nas interfaces.', 'Explore tokens and components used in the interfaces.'), Grid2X2],
    ['case', 'Case Study', t('Veja as decisões de produto, serviço e implementação.', 'Read the product, service and implementation decisions.'), BookOpen],
  ] as const
  return <>
    <section className="eco-hero">
      <div><p className="eco-kicker">{t('Conceito independente · Tricia Linewberg', 'Independent concept · Tricia Linewberg')}</p>
        <h1>Direct Drone Delivery</h1><p>{t('Do restaurante ao consumidor. Experimente o mesmo pedido pelas três perspectivas do serviço.', 'Restaurant to consumer. Follow the same order through all three service perspectives.')}</p>
        <a className="eco-primary" href="#guia">{t('Seguir demonstração', 'Follow the demo')} <ArrowRight /></a></div>
      <img src="/portfolio/cover.webp" alt="" />
    </section>
    <section className="eco-section"><h2>{t('Experimente o ecossistema', 'Explore the ecosystem')}</h2>
      <div className="eco-entry-grid">{links.map(([route, title, description, Icon]) =>
        <a className="eco-panel eco-entry" key={route} href={`/?demo=${route}`}><Icon /><h3>{title}</h3><p>{description}</p></a>)}</div>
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
