import { useState } from 'react'
import { ArrowRight, Drone, Info } from 'lucide-react'
import '../demo/consumer.css'
import { DetailDialog } from '../demo/components'
import { useLanguage } from './language'
import { Alert, Empty, Metric } from './ui'

export default function DesignSystem() {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const [variant, setVariant] = useState('neutral')
  const [feedback, setFeedback] = useState(false)
  return <>
    <header className="eco-pagehead"><p className="eco-kicker">iFood Drone</p><h1>Design System</h1>
      <p>{t('Fundamentos, componentes e padrões do protótipo. Os exemplos usam o mesmo código das experiências.', 'Foundations, components and patterns. Examples share production prototype code.')}</p></header>
    <nav className="eco-inline" aria-label={t('Nesta página', 'On this page')}>
      <a className="eco-text-link" href="#foundations">Foundations</a><a className="eco-text-link" href="#components">Components</a><a className="eco-text-link" href="#patterns">Patterns</a>
    </nav>
    <section id="foundations" className="eco-section"><h2>Foundations</h2><p>{t('A identidade combina vermelho de marca, superfícies claras e tipografia de alta hierarquia. Estados críticos sempre têm rótulo em texto.', 'Brand red, light surfaces and strong typography set the hierarchy. Critical states always have a text label.')}</p>
      <div className="eco-entry-grid">
        <div className="eco-panel"><h3>{t('Cor e contraste', 'Color and contrast')}</h3>
          {[['#b5152a', '--eco-brand'], ['#262027', '--eco-ink'], ['#faf7f7', '--eco-bg'], ['#135cac', '--eco-focus']].map(([color, token]) =>
            <div className="eco-swatch" key={token}><i style={{ backgroundColor: color }} /><code>{token}</code> {color}</div>)}
        </div>
        <div className="eco-panel"><h3>{t('Tipografia e composição', 'Type and layout')}</h3><p>{t('Fonte do sistema com títulos fluidos e espaço base de 16 px. Interfaces agrupam uma coluna em telas estreitas e usam duas colunas a partir de 832 px nos portais.', 'System font, fluid headings and a 16 px base gap. Interfaces stack on narrow screens and use two columns from 832 px in the portals.')}</p><code>--eco-radius: 1rem</code></div>
        <div className="eco-panel"><h3>{t('Interação e dados', 'Interaction and data')}</h3><p><Drone aria-hidden="true" /> {t('Ícones Lucide acompanham rótulos. Foco de 3 px, alvos de 44 px e respeito a movimento reduzido. Métricas mostram valores e contexto de amostra.', 'Lucide icons complement labels. 3 px focus, 44 px controls and reduced motion. Metrics show values and sample context.')}</p></div>
      </div>
    </section>
    <section id="components" className="eco-section"><h2>Components</h2>
      <div className="eco-entry-grid">
        <div className="eco-panel"><h3>{t('Ações e diálogo', 'Actions and dialog')}</h3><p>{t('Uma ação primária por contexto. Use diálogo para conteúdo que requer foco; Escape fecha e devolve o foco.', 'Use one primary action per context. Dialogs contain focused content; Escape closes and restores focus.')}</p>
          <button className="eco-primary" onClick={() => setOpen(true)}>{t('Abrir exemplo', 'Open example')} <ArrowRight /></button>
          <button disabled>{t('Ação indisponível', 'Unavailable action')}</button>
          {open && <DetailDialog title={t('Detalhe da carga', 'Package detail')} close={() => setOpen(false)}><p>{t('Exemplo local de diálogo com título acessível.', 'Local dialog example with an accessible title.')}</p></DetailDialog>}
        </div>
        <div className="eco-panel"><h3>{t('Status e métricas', 'Status and metrics')}</h3><label>{t('Variante', 'Variant')} <select value={variant} onChange={event => setVariant(event.target.value)}>
          <option value="neutral">{t('Neutro', 'Neutral')}</option><option value="success">{t('Sucesso', 'Success')}</option><option value="warning">{t('Atenção', 'Warning')}</option></select></label>
          <p><span className="eco-badge" data-tone={variant}>{variant === 'success' ? t('Recebido', 'Received') : variant === 'warning' ? t('Interrompido', 'Interrupted') : t('Confirmado', 'Confirmed')}</span></p>
          <dl className="eco-metrics"><Metric label={t('Pedidos ativos · exemplo', 'Active orders · example')} value={2} /></dl></div>
        <div className="eco-panel"><h3>{t('Feedback e estados', 'Feedback and states')}</h3>
          <Empty>{t('Nenhum pedido corresponde à seleção.', 'No orders match the selection.')}</Empty>
          <button aria-expanded={feedback} onClick={() => setFeedback(value => !value)}><Info aria-hidden="true" /> {t('Alternar alerta', 'Toggle alert')}</button>
          {feedback && <Alert>{t('A estação está pausada. Confira a disponibilidade antes de prosseguir.', 'The station is paused. Check availability before proceeding.')}</Alert>}
        </div>
      </div>
    </section>
    <section className="eco-section" id="patterns"><h2>Patterns</h2>
      <div className="eco-entry-grid">
        <a className="eco-panel eco-entry" href="/?demo=consumer"><h3>Checkout & Tracking</h3><p>{t('Consentimento, resumo financeiro, progresso e confirmação de recebimento.', 'Consent, financial summary, progress and receipt confirmation.')}</p></a>
        <a className="eco-panel eco-entry" href="/?demo=restaurant"><h3>Order Management</h3><p>{t('Filtros, tabela, detalhe e checklist baseado no estágio.', 'Filters, table, order detail and stage-based checklist.')}</p></a>
        <a className="eco-panel eco-entry" href="/?demo=operations"><h3>Operations & Recovery</h3><p>{t('Dashboard, mapa com perspectiva textual, registro de incidente e resolução.', 'Dashboard, map with text alternatives, incident reporting and recovery.')}</p></a>
      </div>
    </section>
  </>
}
