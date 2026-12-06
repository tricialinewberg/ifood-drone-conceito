import { useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'
import { Check, CircleAlert, Clock3, Drone, Headphones, House, MapPin, PackageCheck, Store, Truck } from 'lucide-react'
import { Summary } from './components'
import { canFallback, deliveries, money, stages, updateOrder } from './order'
import type { Cart, Order, OrderEvent } from './order'

const stageTitles = [
  'Pedido confirmado', 'Em preparação', 'Pronto para coleta', 'Pedido coletado',
  'Em transporte aéreo', 'Disponível para recebimento seguro', 'Pedido recebido',
]
const stageMessages = [
  'A Casa do Sabor recebeu seu pedido.', 'A cozinha está preparando seus itens.',
  'A embalagem e a estação estão prontas neste cenário.', 'Seu pedido já saiu da estação do restaurante.',
  'Seu pedido está indo direto do restaurante ao local de recebimento.',
  'A operação simulada confirmou que o pacote está disponível com segurança. Só confirme depois de recebê-lo.',
  'Seu pedido simulado foi concluído.',
]

const etaByStage = ['20–30 min', '15–25 min', '10–15 min', '8–12 min', '4–8 min', 'Disponível agora', 'Concluído']
const markers = ['12%', '12%', '12%', '32%', '63%', '88%', '88%']

function RouteMap({ index, ground, paused }: { index: number; ground: boolean; paused: boolean }) {
  const Marker = paused ? CircleAlert : ground ? Truck : Drone
  return <figure className="dr-route">
    <div className="dr-map" aria-hidden="true">
      <div className="dr-water" /><div className="dr-park dr-park-north" /><div className="dr-park dr-park-south" />
      <div className="dr-road dr-road-north" /><div className="dr-road dr-road-south" /><div className="dr-road dr-road-cross" />
      <div className="dr-path" /><div className="dr-location dr-origin"><Store /></div>
      <div className="dr-location dr-destination"><House /></div>
      <div className="dr-marker" style={{ left: markers[index] }}><Marker /></div>
    </div>
    <figcaption><span><Store /> Restaurante</span><span>{ground ? 'Trajeto convencional ilustrativo' : 'Rota aérea ilustrativa'}</span><span><House /> Recebimento</span></figcaption>
  </figure>
}

export default function Tracking({ order, setOrder, reset, address, cart }: {
  order: Order; setOrder: Dispatch<SetStateAction<Order | null>>; reset: () => void; address: string; cart: Cart
}) {
  const statusHeading = useRef<HTMLHeadingElement>(null)
  const [support, setSupport] = useState(false)
  const [receipt, setReceipt] = useState(false)
  const [rating, setRating] = useState(0)
  const [rated, setRated] = useState(false)
  const index = stages.indexOf(order.stage)
  const ground = order.modality === 'ground'
  const interrupted = order.recovery === 'interrupted'
  const cancelled = order.recovery === 'cancelled' || order.recovery === 'refunded'
  const delivered = order.stage === 'delivered'
  const awaiting = order.stage === 'awaiting_receipt' && order.recovery === 'none'
  const groundTitles = ['Pedido confirmado', 'Em preparação', 'Pronto para retirada', 'Pedido retirado',
    'Em entrega convencional', 'Disponível para recebimento', 'Pedido recebido']
  const titleFor = (position: number) => (ground ? groundTitles : stageTitles)[position]
  const title = cancelled ? 'Pedido cancelado' : interrupted ? 'Entrega interrompida' : titleFor(index)
  const description = cancelled
    ? order.recovery === 'refunded' ? 'Reembolso simulado concluído.' : 'Reembolso simulado em processamento.'
    : interrupted ? 'A operação está avaliando a situação. Não se aproxime da aeronave.'
    : ground ? ({
      2: 'O restaurante embalou o pedido para a retirada.',
      3: 'A pessoa entregadora retirou o pedido no restaurante.',
      4: 'Seu pedido está a caminho pela modalidade convencional.',
      5: 'Confirme somente depois de receber o pedido.',
    } as Partial<Record<number, string>>)[index] ?? stageMessages[index] : stageMessages[index]
  const eta = cancelled ? 'Encerrado' : interrupted ? 'Sem previsão atualizada'
    : ground && index < 5 ? deliveries.ground.eta : etaByStage[index]

  function dispatch(event: OrderEvent) {
    setOrder(previous => previous ? updateOrder(previous, event) : previous)
    if (event !== 'advance' || index === stages.length - 3) {
      requestAnimationFrame(() => statusHeading.current?.focus())
    }
  }

  return <>
    <div className="dr-split">
      <div className="dr-tracking">
        <section className="dr-panel dr-tracking-hero">
          <div className="dr-order-meta"><span>Pedido DEMO-001</span><span>{deliveries[order.modality].name}</span></div>
          <div className="dr-track-status" role="status">
            <p className="dr-eta"><Clock3 /> {eta}</p>
            <h2 ref={statusHeading} tabIndex={-1}>{title}</h2><p>{description}</p>
          </div>
          {!cancelled && <RouteMap index={index} ground={ground} paused={interrupted} />}
          <p className="dr-address-line"><MapPin /> {address}</p>
        </section>

        {interrupted && <section className="dr-panel dr-recovery">
          <h2>Resolva a entrega</h2>
          {canFallback(order) ? <>
            <p>Você pode trocar para entrega convencional. O prazo passa para <strong>{deliveries.ground.eta}</strong> e a taxa continua em <strong>{money(deliveries.ground.fee)}</strong>.</p>
            <button className="dr-primary" onClick={() => dispatch('fallback')}>Aceitar entrega convencional</button>
          </> : <p>A coleta já aconteceu. A operação cuida da recuperação e você pode solicitar o reembolso simulado.</p>}
          <button onClick={() => dispatch('cancel')}>Cancelar e solicitar reembolso</button>
        </section>}

        {!ground && !cancelled && !delivered && <section className="dr-panel dr-receipt">
          <h2><PackageCheck /> Recebimento seguro</h2>
          <p>Aguarde a confirmação de liberação. Fique longe da aeronave e retire o pacote apenas quando o acompanhamento indicar que ele está disponível com segurança.</p>
          {awaiting ? <><label className="dr-check"><input type="checkbox" checked={receipt} onChange={event => setReceipt(event.target.checked)} /> Já retirei o pacote após a liberação.</label>
            <button className="dr-primary" disabled={!receipt} onClick={() => dispatch('receive')}>Confirmar recebimento</button></>
            : <p className="dr-muted">A retirada ainda não está liberada.</p>}
        </section>}
        {ground && awaiting && <section className="dr-panel"><h2>Recebimento</h2>
          <button className="dr-primary" onClick={() => dispatch('receive')}>Confirmar que recebi o pedido</button>
        </section>}

        {delivered && <section className="dr-panel">
          <h2>Como foi sua entrega?</h2>
          {rated ? <p role="status">Obrigado pela avaliação simulada de {rating} de 5.</p>
            : <><fieldset className="dr-rating"><legend>Dê uma nota de 1 a 5</legend>
              <div>{[1, 2, 3, 4, 5].map(value => <label key={value}><input type="radio" name="rating" checked={rating === value} onChange={() => setRating(value)} /><span>{value}</span></label>)}</div>
            </fieldset><button className="dr-primary" onClick={() => setRated(true)} disabled={!rating}>Enviar avaliação</button></>}
        </section>}
      </div>

      <div className="dr-tracking">
        <section className="dr-panel">
          <h2>Histórico da entrega</h2>
          <ol className="dr-timeline" role="list">{stages.map((stage, position) => {
            const current = position === index && order.recovery === 'none'
            return <li key={stage} aria-current={current ? 'step' : undefined}>
              <span className="dr-timeline-dot">{position < index ? <Check aria-hidden="true" /> : position + 1}</span>
              <div><strong>{titleFor(position)}</strong><small>{position < index || (current && delivered) ? 'Concluída' : current ? 'Etapa atual'
                : position === index ? 'Último evento registrado' : cancelled ? 'Encerrada' : 'Pendente'}</small></div>
            </li>
          })}</ol>
        </section>
        <Summary cart={cart} modality={order.modality} />
        <section className="dr-panel dr-support">
          <button aria-expanded={support} aria-controls="support-panel" onClick={() => setSupport(value => !value)}><Headphones /> Preciso de ajuda</button>
          <div id="support-panel" hidden={!support}><p>Seu código de atendimento é <strong>DEMO-001</strong>. Este canal é demonstrativo e não envia solicitações.</p></div>
        </section>
      </div>
    </div>

    <aside className="dr-simulator" aria-label="Simulador de eventos">
      <details><summary>Controles da simulação</summary>
        <p>Use este painel para representar eventos fictícios da operação.</p>
        <div className="dr-sim-actions">
          <button disabled={updateOrder(order, 'advance') === order} onClick={() => dispatch('advance')}>Avançar etapa</button>
          <button disabled={updateOrder(order, 'interrupt') === order} onClick={() => dispatch('interrupt')}>Simular interrupção</button>
          <button disabled={order.recovery !== 'cancelled'} onClick={() => dispatch('refund')}>Simular reembolso concluído</button>
          <button onClick={reset}>Reiniciar demonstração</button>
        </div>
      </details>
    </aside>
  </>
}
