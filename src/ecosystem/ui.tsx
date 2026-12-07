import type { ReactNode } from 'react'
import { Inbox } from 'lucide-react'
import { useLanguage } from './language'
import type { Delivery, Event } from './domain'
import { issueLabels } from './issues'
import { stages } from '../demo/order'

const labels = [
  ['Confirmado', 'Confirmed'], ['Em preparação', 'In preparation'], ['Pronto para coleta', 'Ready for pickup'],
  ['Coletado', 'Picked up'], ['Em trânsito', 'In transit'], ['Aguardando recebimento', 'Awaiting receipt'], ['Recebido', 'Received'],
] as const
export function Status({ order }: { order: Delivery }) {
  const { t, locale } = useLanguage()
  const label = order.recovery === 'cancelled' ? t('Cancelado', 'Cancelled')
    : order.recovery === 'interrupted' ? t('Interrompido', 'Interrupted') : labels[stages.indexOf(order.stage)][locale === 'en' ? 1 : 0]
  return <span className="eco-badge" data-tone={order.recovery === 'interrupted' ? 'warning' : order.stage === 'delivered' ? 'success' : 'neutral'}>{label}</span>
}

export function Metric({ label, value, detail }: { label: string; value: ReactNode; detail?: string }) {
  return <div className="eco-metric"><dt>{label}</dt><dd>{value}</dd>{detail && <p>{detail}</p>}</div>
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="eco-empty"><Inbox aria-hidden="true" /><p>{children}</p></div>
}

export function Alert({ children }: { children: ReactNode }) {
  return <p role="alert" className="eco-alert">{children}</p>
}

export function EventHistory({ history }: { history: Event[] }) {
  const { t, locale } = useLanguage()
  const names = {
    place: t('Pedido registrado', 'Order placed'), check: t('Checklist atualizado', 'Checklist updated'),
    advance: t('Etapa avançada', 'Stage advanced'), interrupt: t('Ocorrência registrada', 'Incident reported'),
    resolve: t('Recuperação registrada', 'Recovery recorded'), receive: t('Recebimento confirmado', 'Receipt confirmed'),
    fallback: t('Alternativa aceita', 'Alternative accepted'), cancel: t('Cancelamento solicitado', 'Cancellation requested'),
    refund: t('Reembolso simulado', 'Refund simulated'), rate: t('Avaliação registrada', 'Rating submitted'),
  }
  const actors = {
    consumer: t('Consumidor', 'Consumer'), restaurant: t('Restaurante', 'Restaurant'),
    operations: t('Operação', 'Operations'), simulator: t('Simulador', 'Simulator'),
  }
  return <ol className="eco-events">{[...history].reverse().map(({ id, at, actor, action, version }) => <li key={id}>
    <strong>{names[action.type]}</strong>
    <small>{actors[actor]} · <time dateTime={at}>{new Date(at).toLocaleString(locale, { dateStyle: 'short', timeStyle: 'short' })}</time> · v{version}</small>
    {action.type === 'interrupt' && <p>{t(...issueLabels[action.incident])}</p>}
    {action.type === 'resolve' && <p>{action.note}</p>}
  </li>)}</ol>
}
