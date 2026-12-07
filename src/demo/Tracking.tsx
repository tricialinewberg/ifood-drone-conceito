import { useRef, useState } from 'react'
import { Check, CircleAlert, Clock3, Drone, Headphones, House, MapPin, PackageCheck, Store, Truck } from 'lucide-react'
import { Summary } from './components'
import { addresses, canFallback, deliveries, stages, updateOrder } from './order'
import type { OrderEvent } from './order'
import type { Action, Delivery } from '../ecosystem/domain'
import { send, shortId } from '../ecosystem/store'
import { issueLabels } from '../ecosystem/issues'
import { useCatalog } from '../ecosystem/catalog'
import { useLanguage } from '../ecosystem/language'

const stageTitles = [
  ['Pedido confirmado', 'Order confirmed'], ['Em preparação', 'In preparation'], ['Pronto para coleta', 'Ready for pickup'],
  ['Pedido coletado', 'Order picked up'], ['Em transporte aéreo', 'In aerial transit'],
  ['Disponível para recebimento seguro', 'Available for safe receipt'], ['Pedido recebido', 'Order received'],
]
const stageMessages = [
  ['A Casa do Sabor recebeu seu pedido.', 'Casa do Sabor received your order.'],
  ['A cozinha está preparando seus itens.', 'The kitchen is preparing your items.'],
  ['A embalagem e a estação estão prontas neste cenário.', 'The package and station are ready in this scenario.'],
  ['Seu pedido já saiu da estação do restaurante.', 'Your order has left the restaurant station.'],
  ['Seu pedido está indo direto do restaurante ao local de recebimento.', 'Your order is traveling directly from the restaurant to the receiving location.'],
  ['A operação simulada confirmou que o pacote está disponível com segurança. Só confirme depois de recebê-lo.', 'Simulated operations confirmed that the package is safely available. Confirm only after receipt.'],
  ['Seu pedido simulado foi concluído.', 'Your simulated order is complete.'],
]
const markers = ['12%', '12%', '12%', '32%', '63%', '88%', '88%']

function RouteMap({ index, ground, paused }: { index: number; ground: boolean; paused: boolean }) {
  const { t } = useLanguage()
  const Marker = paused ? CircleAlert : ground ? Truck : Drone
  return <figure className="dr-route">
    <div className="dr-map" aria-hidden="true">
      <div className="dr-water" /><div className="dr-park dr-park-north" /><div className="dr-park dr-park-south" />
      <div className="dr-road dr-road-north" /><div className="dr-road dr-road-south" /><div className="dr-road dr-road-cross" />
      <div className="dr-path" /><div className="dr-location dr-origin"><Store /></div>
      <div className="dr-location dr-destination"><House /></div>
      <div className="dr-marker" style={{ left: markers[index] }}><Marker /></div>
    </div>
    <figcaption><span><Store /> { t('Restaurante','Restaurant') }</span><span>{ground ? t('Trajeto convencional ilustrativo','Illustrative conventional route') : t('Rota aérea ilustrativa','Illustrative aerial route')}</span><span><House /> { t('Recebimento','Receipt') }</span></figcaption>
  </figure>
}

export default function Tracking({ order, reset }: { order: Delivery; reset: () => void }) {
  const { t, locale } = useLanguage()
  const { price, delivery } = useCatalog()
  const languageIndex = locale === 'en' ? 1 : 0
  const etaByStage = ['20–30 min', '15–25 min', '10–15 min', '8–12 min', '4–8 min', t('Disponível agora', 'Available now'), t('Concluído', 'Completed')]
  const [error, setError] = useState(false)
  const statusHeading = useRef<HTMLHeadingElement>(null)
  const [support, setSupport] = useState(false)
  const [receiptVersion, setReceiptVersion] = useState<number>()
  const receipt = receiptVersion === order.version
  const [rating, setRating] = useState(0)
  const index = stages.indexOf(order.stage)
  const ground = order.modality === 'ground'
  const interrupted = order.recovery === 'interrupted'
  const cancelled = order.recovery === 'cancelled'
  const delivered = order.stage === 'delivered'
  const awaiting = order.stage === 'awaiting_receipt' && order.recovery === 'none'
  const groundTitles = [t('Pedido confirmado','Order confirmed'), t('Em preparação','In preparation'), t('Pronto para retirada','Ready for pickup'), t('Pedido retirado','Order picked up'),
    t('Em entrega convencional','Out for conventional delivery'), t('Disponível para recebimento','Ready to receive'), t('Pedido recebido','Order received')]
  const titleFor = (position: number) => (ground ? groundTitles[position] : stageTitles[position][languageIndex])
  const title = cancelled ? t('Pedido cancelado','Order cancelled') : interrupted ? t('Entrega interrompida','Delivery interrupted') : titleFor(index)
  const description = cancelled
    ? order.financial === 'refunded' ? t('Reembolso simulado concluído.','Simulated refund completed.') : t('Reembolso simulado em processamento.','Simulated refund pending.')
    : interrupted ? t('A operação está avaliando a situação. Não se aproxime da aeronave.','Operations is reviewing the situation. Stay away from the aircraft.')
    : ground ? ({
      2: t('O restaurante embalou o pedido para a retirada.','The restaurant packed your order for pickup.'),
      3: t('A pessoa entregadora retirou o pedido no restaurante.','Your courier picked up the order at the restaurant.'),
      4: t('Seu pedido está a caminho pela modalidade convencional.','Your order is on its way via conventional delivery.'),
      5: t('Confirme somente depois de receber o pedido.','Confirm only after receiving your order.'),
    } as Partial<Record<number, string>>)[index] ?? stageMessages[index][languageIndex] : stageMessages[index][languageIndex]
  const eta = cancelled ? t('Encerrado','Closed') : interrupted ? t('Sem previsão atualizada','No updated estimate')
    : ground && index < 5 ? deliveries.ground.eta : etaByStage[index]

  async function dispatch(event: OrderEvent) {
    const actor = ['advance', 'interrupt', 'refund'].includes(event) ? 'simulator' : 'consumer'
    const action: Action = event === 'interrupt' ? { type: event, incident: 'weather' }
      : event === 'receive' ? { type: event, confirmed: ground || receipt } : { type: event }
    const accepted = await send(actor, action, order)
    setError(!accepted)
    if (!accepted) return
    setReceiptVersion(undefined)
    if (event !== 'advance' || index === stages.length - 3) {
      requestAnimationFrame(() => statusHeading.current?.focus())
    }
  }

  return <>
    {error && <p role="alert">{t('A ação não foi registrada. Confira o status atual e tente novamente.', 'The action could not be saved. Check the latest status and try again.')}</p>}
    <div className="dr-split">
      <div className="dr-tracking">
        <section className="dr-panel dr-tracking-hero">
          <div className="dr-order-meta"><span>{t('Pedido', 'Order')} {shortId(order.id)}</span><span>{delivery(order.modality)}</span></div>
          <div className="dr-track-status" role="status">
            <p className="dr-eta"><Clock3 /> {eta}</p>
            <h2 ref={statusHeading} tabIndex={-1}>{title}</h2>
            {interrupted && order.incident && <p><strong>{t(...issueLabels[order.incident])}</strong></p>}
            <p>{description}</p>
          </div>
          {!cancelled && <RouteMap index={index} ground={ground} paused={interrupted} />}
          <p className="dr-address-line"><MapPin /> {addresses[order.address].address}</p>
        </section>

        {interrupted && <section className="dr-panel dr-recovery">
          <h2>{t('Resolva a entrega','Resolve this delivery')}</h2>
          {canFallback(order) ? <>
            <p>{t('Você pode trocar para entrega convencional. O prazo passa para', 'You can switch to conventional delivery. The new estimate is')} <strong>{deliveries.ground.eta}</strong> {t('e a taxa continua em', 'and the fee remains')} <strong>{price(deliveries.ground.fee)}</strong>.</p>
            <button className="dr-primary" onClick={() => dispatch('fallback')}>{t('Aceitar entrega convencional','Accept conventional delivery')}</button>
          </> : <p>{t('A coleta já aconteceu. A operação cuida da recuperação e você pode solicitar o reembolso simulado.','Pickup already happened. Operations is handling recovery and you can request a simulated refund.')}</p>}
          <button onClick={() => dispatch('cancel')}>{t('Cancelar e solicitar reembolso','Cancel and request refund')}</button>
        </section>}

        {!ground && !cancelled && !delivered && <section className="dr-panel dr-receipt">
          <h2><PackageCheck /> { t('Recebimento seguro','Safe receipt') }</h2>
          <p>{t('Aguarde a confirmação de liberação. Fique longe da aeronave e retire o pacote apenas quando o acompanhamento indicar que ele está disponível com segurança.','Wait for release confirmation. Stay away from the aircraft and collect the package only when tracking says it is safely available.')}</p>
          {awaiting ? <><label className="dr-check"><input type="checkbox" checked={receipt} onChange={event => setReceiptVersion(event.target.checked ? order.version : undefined)} /> { t('Já retirei o pacote após a liberação.','I collected the package after release.') }</label>
            <button className="dr-primary" disabled={!receipt} onClick={() => dispatch('receive')}>{t('Confirmar recebimento','Confirm receipt')}</button></>
            : <p className="dr-muted">{t('A retirada ainda não está liberada.','Pickup has not been cleared yet.')}</p>}
        </section>}
        {ground && awaiting && <section className="dr-panel"><h2>{t('Recebimento','Receipt')}</h2>
          <button className="dr-primary" onClick={() => dispatch('receive')}>{t('Confirmar que recebi o pedido','Confirm that I received the order')}</button>
        </section>}

        {delivered && <section className="dr-panel">
          <h2>{t('Como foi sua entrega?','How was your delivery?')}</h2>
          {order.rating ? <p role="status">{t(`Obrigado pela avaliação simulada de ${order.rating} de 5.`, `Thanks for your simulated rating of ${order.rating} out of 5.`)}</p>
            : <><fieldset className="dr-rating"><legend>{t('Dê uma nota de 1 a 5','Rate from 1 to 5')}</legend>
              <div>{[1, 2, 3, 4, 5].map(value => <label key={value}><input type="radio" name="rating" checked={rating === value} onChange={() => setRating(value)} /><span>{value}</span></label>)}</div>
            </fieldset><button className="dr-primary" onClick={async () => setError(!await send('consumer', { type: 'rate', rating }, order))} disabled={!rating}>{t('Enviar avaliação','Submit rating')}</button></>}
        </section>}
      </div>

      <div className="dr-tracking">
        <section className="dr-panel">
          <h2>{t('Histórico da entrega','Delivery history')}</h2>
          <ol className="dr-timeline" role="list">{stages.map((stage, position) => {
            const current = position === index && order.recovery === 'none'
            return <li key={stage} aria-current={current ? 'step' : undefined}>
              <span className="dr-timeline-dot">{position < index ? <Check aria-hidden="true" /> : position + 1}</span>
              <div><strong>{titleFor(position)}</strong><small>{position < index || (current && delivered) ? t('Concluída','Completed') : current ? t('Etapa atual','Current step')
                : position === index ? t('Último evento registrado','Last recorded event') : cancelled ? t('Encerrada','Closed') : t('Pendente','Pending')}</small></div>
            </li>
          })}</ol>
        </section>
        <Summary cart={order.cart} modality={order.modality} />
        <section className="dr-panel dr-support">
          <button aria-expanded={support} aria-controls="support-panel" onClick={() => setSupport(value => !value)}><Headphones /> { t('Preciso de ajuda','I need help') }</button>
          <div id="support-panel" hidden={!support}><p>{t('Seu código de atendimento é', 'Your support reference is')} <strong>{shortId(order.id)}</strong>. {t('Este canal é demonstrativo e não envia solicitações.', 'This demo channel does not send requests.')}</p></div>
        </section>
      </div>
    </div>

    <aside className="dr-simulator" aria-label={t('Simulador de eventos', 'Event simulator')}>
      <details><summary>{t('Controles da simulação','Simulation controls')}</summary>
        <p>{t('Use este painel para representar eventos fictícios da operação.','Use this panel to represent fictional operations events.')}</p>
        <div className="dr-sim-actions">
          <button disabled={updateOrder(order, 'advance') === order} onClick={() => dispatch('advance')}>{t('Avançar etapa','Advance step')}</button>
          <button disabled={updateOrder(order, 'interrupt') === order} onClick={() => dispatch('interrupt')}>{t('Simular interrupção','Simulate interruption')}</button>
          <button disabled={order.financial !== 'refund_pending'} onClick={() => dispatch('refund')}>{t('Simular reembolso concluído','Simulate completed refund')}</button>
          <button onClick={reset}>{t('Reiniciar demonstração','Restart consumer demo')}</button>
        </div>
      </details>
    </aside>
  </>
}
