import { useState } from 'react'
import { ArrowUpRight, Clock3, Drone, House, MapPin, PackageCheck, Radio, Search, Store } from 'lucide-react'
import { addresses, deliveries, menu, stages, totals } from '../demo/order'
import { capacity, checks, incidents, occupied } from './domain'
import type { Action, Delivery, Incident } from './domain'
import { send, setStation, shortId, useWorkspace } from './store'
import { Alert, Empty, EventHistory, Metric, Status } from './ui'
import { issueLabels, issueSeverity } from './issues'
import { useCatalog } from './catalog'
import { useLanguage } from './language'

const isActive = (order: Delivery) => order.stage !== 'delivered' && order.recovery !== 'cancelled'

function Map({ orders, selected, select }: { orders: Delivery[]; selected?: Delivery; select: (id: string) => void }) {
  const { t } = useLanguage()
  return <figure className="eco-map">
    <div className="eco-map-view"><div className="eco-map-river" /><div className="eco-map-route" />
      <span className="eco-map-origin"><Store /> Casa do Sabor</span>
      <span className="eco-map-station"><Radio /> {t('Estação Aurora', 'Aurora station')}</span>
      <span className="eco-map-destination"><House /> Casa Jardim</span>
      {selected?.modality === 'drone' && <span className="eco-map-drone" style={{ left: `${[39, 39, 39, 46, 60, 74, 74][stages.indexOf(selected.stage)]}%` }}><Drone /></span>}
    </div>
    <figcaption>{t('Corredor aéreo esquemático. Localizações e eventos sintéticos.', 'Schematic air corridor. Synthetic locations and events.')}</figcaption>
    {orders.length > 0 && <div className="eco-map-orders" aria-label={t('Selecionar entrega no mapa', 'Select delivery on map')}>
      {orders.map(order => <button key={order.id} aria-pressed={selected?.id === order.id} onClick={() => select(order.id)}><MapPin /> {shortId(order.id)}</button>)}
    </div>}
  </figure>
}

function Analytics({ orders }: { orders: Delivery[] }) {
  const { t, locale } = useLanguage()
  const completed = orders.filter(order => order.stage === 'delivered')
  const cancelled = orders.filter(order => order.recovery === 'cancelled')
  const interrupted = orders.filter(order => order.history.some(event => event.action.type === 'interrupt'))
  const recovered = interrupted.filter(order => order.history.some(event => ['resolve', 'fallback'].includes(event.action.type)) && order.recovery === 'none')
  const ratings = completed.flatMap(order => order.rating ? [order.rating] : [])
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 })
  const average = (values: number[]) => values.length ? number.format(values.reduce((sum, n) => sum + n, 0) / values.length) : '—'
  const ratio = (amount: number, total: number) => total ? new Intl.NumberFormat(locale, { style: 'percent' }).format(amount / total) : '—'
  const duration = (order: Delivery, from: number, to: number) => (Date.parse(order.history[to].at) - Date.parse(order.history[from].at)) / 60_000
  const times = completed.map(order => duration(order, 0, order.history.findIndex(event => event.action.type === 'receive')))
  function stepTimes(start: number) {
    return orders.flatMap(order => {
      if (order.history.some(event => ['fallback', 'resolve'].includes(event.action.type))) return []
      const advances = order.history.flatMap((event, index) => event.action.type === 'advance' ? [index] : [])
      return advances.length > start + 1 ? [duration(order, advances[start], advances[start + 1])] : []
    })
  }
  const punctual = times.filter((minutes, index) => minutes <= (completed[index].modality === 'drone' ? 30 : 60)).length
  return <section className="eco-panel"><h2>{t('Indicadores da sessão', 'Session analytics')}</h2>
    <p>{t('Amostra sintética. Tempos medidos pelos eventos desta sessão de demonstração.', 'Synthetic sample. Times are measured from events in this demo session.')}</p>
    <dl className="eco-metrics eco-analytics">
      <Metric label={t('Concluídas', 'Completed')} value={completed.length} />
      <Metric label={t('Tempo de entrega · min', 'Delivery time · min')} value={average(times)} />
      <Metric label={t('Dentro do prazo', 'On time')} value={ratio(punctual, completed.length)} />
      <Metric label={t('Preparação · min', 'Preparation · min')} value={average(stepTimes(0))} />
      <Metric label={t('Coleta · min', 'Pickup · min')} value={average(stepTimes(1))} />
      <Metric label={t('Interrupção', 'Interruption rate')} value={ratio(interrupted.length, orders.length)} />
      <Metric label={t('Cancelamento', 'Cancellation rate')} value={ratio(cancelled.length, orders.length)} />
      <Metric label={t('Incidentes recuperados', 'Incidents recovered')} value={ratio(recovered.length, interrupted.length)} />
      <Metric label={t('Avaliação média · /5', 'Average rating · /5')} value={average(ratings)} />
    </dl>
    <div className="eco-chart" aria-label={t('Distribuição de pedidos', 'Order distribution')}>
      {[[t('Ativos', 'Active'), orders.filter(isActive).length], [t('Concluídos', 'Completed'), completed.length], [t('Cancelados', 'Cancelled'), cancelled.length]].map(([label, value]) =>
        <label key={label}>{label} <meter min={0} max={Math.max(1, orders.length)} value={Number(value)} /> {value}</label>)}
    </div>
  </section>
}

function Fleet({ orders }: { orders: Delivery[] }) {
  const { t } = useLanguage()
  const airborne = orders.filter(order => order.modality === 'drone' && isActive(order)
    && ['collected', 'in_transit', 'awaiting_receipt'].includes(order.stage))
  const count = Math.max(2, airborne.length)
  return <section className="eco-panel"><h2>{t('Frota simulada', 'Simulated fleet')}</h2>
    <ul className="eco-fleet">{Array.from({ length: count }, (_, index) => {
      const order = airborne[index]
      return <li key={index}><Drone /><div><strong>AUR-{String(index + 1).padStart(2, '0')}</strong>
        <small>{order ? shortId(order.id) : t('Disponível', 'Available')}</small>{order && <Status order={order} />}</div>
        <span>{order ? '76%' : '98%'}<small>{t('Bateria ilustrativa', 'Illustrative battery')}</small></span></li>
    })}</ul>
  </section>
}

export default function Portal({ operations }: { operations: boolean }) {
  const { t, locale } = useLanguage()
  const workspace = useWorkspace()
  const { product } = useCatalog()
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [severity, setSeverity] = useState('all')
  const [selectedId, select] = useState('')
  const [tab, setTab] = useState('queue')
  const [error, setError] = useState(false)
  const [issue, setIssue] = useState<Incident | ''>('')
  const [note, setNote] = useState('')
  const [limit, setLimit] = useState(8)
  const orders = workspace.orders
  const active = orders.filter(isActive)
  const queue = orders.filter(order =>
    (!query || order.id.toLowerCase().includes(query.trim().toLowerCase()) || addresses[order.address].name.toLowerCase().includes(query.trim().toLowerCase()))
    && (filter === 'all' || filter === order.stage || (filter === 'closed' && !isActive(order)) || (filter === 'incidents' && order.incident))
    && (tab !== 'incidents' || (order.history.some(event => event.action.type === 'interrupt'
      && (severity === 'all' || issueSeverity(event.action.incident) === severity)))))
  const order = queue.find(item => item.id === selectedId) ?? queue[0]
  const stationCount = occupied(workspace)
  const stationAvailable = workspace.station && stationCount < capacity
  const actor = operations ? 'operations' : 'restaurant'

  function choose(id: string) {
    select(id); setIssue(''); setNote(''); setError(false)
  }

  async function dispatch(action: Action) {
    if (!order) return
    const accepted = await send(actor, action, order)
    setError(!accepted)
    if (accepted && action.type === 'interrupt') setIssue('')
    if (accepted && action.type === 'resolve') setNote('')
  }

  const tabs = [
    ['queue', t('Fila de pedidos', 'Order queue')], ['station', t('Estação de coleta', 'Collection station')],
    ['incidents', t('Ocorrências', 'Incidents')], ...(operations ? [['analytics', t('Frota e análise', 'Fleet and analytics')]] : []),
  ]
  const advance = order && (operations ? ['ready_for_collection', 'collected', 'in_transit'].includes(order.stage) : ['confirmed', 'preparing'].includes(order.stage))
  const advanceLabel = order && ({
    confirmed: t('Iniciar preparação', 'Start preparation'), preparing: t('Disponibilizar pedido', 'Make order available'),
    ready_for_collection: t('Registrar coleta simulada', 'Record simulated pickup'),
    collected: t('Registrar início do transporte', 'Record start of transport'),
    in_transit: order.modality === 'drone' ? t('Registrar liberação segura', 'Record safe release') : t('Registrar chegada', 'Record arrival'),
  } as Partial<Record<Delivery['stage'], string>>)[order.stage]
  const eligibleIssues = order && incidents.filter(value => {
    if (value === 'weather') return operations
    if (['station', 'packaging'].includes(value)) return ['preparing', 'ready_for_collection'].includes(order.stage)
    return operations && (value === 'unconfirmed' ? order.stage === 'awaiting_receipt' : ['in_transit', 'awaiting_receipt'].includes(order.stage))
  })

  return <>
    <div className="eco-pagehead">
      <p className="eco-kicker">{t('Ambiente de simulação', 'Simulation environment')}</p>
      <h1>{operations ? 'Drone Operations Center' : 'Restaurant Partner Portal'}</h1>
      <p>{operations ? t('Acompanhe o corredor Aurora e registre eventos de serviço.', 'Monitor the Aurora corridor and record service events.')
        : t('Casa do Sabor · Preparação e coleta na estação Aurora.', 'Casa do Sabor · Preparation and pickup at Aurora station.')}</p>
    </div>
    <dl className="eco-metrics">
      <Metric label={t('Pedidos ativos', 'Active orders')} value={active.length} />
      <Metric label={operations ? t('Em trânsito', 'In transit') : t('Aguardando preparo', 'Awaiting preparation')} value={active.filter(item => item.stage === (operations ? 'in_transit' : 'confirmed')).length} />
      <Metric label={t('Aguardando coleta', 'Awaiting pickup')} value={active.filter(item => item.stage === 'ready_for_collection').length} />
      <Metric label={t('Concluídos', 'Completed')} value={orders.filter(item => item.stage === 'delivered').length} />
      <Metric label={t('Posições livres na estação', 'Open station slots')} value={workspace.station ? capacity - stationCount : 0} />
      <Metric label={t('Incidentes ativos', 'Open incidents')} value={orders.filter(item => item.recovery === 'interrupted').length} />
    </dl>
    {!workspace.station && <Alert>{t('Estação pausada. Novas entregas aéreas e coletas estão bloqueadas.', 'Station paused. New aerial orders and pickups are blocked.')}</Alert>}
    <div className="eco-segments" aria-label={t('Seções do portal', 'Portal sections')}>{tabs.map(([id, label]) =>
      <button key={id} aria-pressed={tab === id} onClick={() => { setTab(id); setFilter(id === 'station' ? 'ready_for_collection' : 'all'); setLimit(8) }}>{label}</button>)}</div>
    {tab === 'analytics' ? <div className="eco-columns"><Analytics orders={orders} /><Fleet orders={orders} /></div> : <>
      {tab === 'station' && <section className="eco-panel eco-station">
        <div><h2><Radio /> {t('Estação Aurora', 'Aurora station')}</h2><p>{stationAvailable ? t('Disponível', 'Available') : t('Indisponível para novas cargas', 'Unavailable for new loads')} · {stationCount}/{capacity} {t('posições ocupadas', 'slots occupied')}</p></div>
        <label><input type="checkbox" role="switch" checked={workspace.station} onChange={async event => setError(!await setStation(event.target.checked))} /> {t('Estação habilitada', 'Station enabled')}</label>
      </section>}
      {operations && tab === 'queue' && <Map orders={queue.filter(item => item.modality === 'drone').slice(0, limit)} selected={order} select={choose} />}
      {error && <Alert>{t('A ação não foi registrada. Confira o estado atualizado e tente novamente.', 'The action could not be saved. Check the updated status and try again.')}</Alert>}
      <div className="eco-columns">
        <section className="eco-panel eco-queue">
          <h2>{tab === 'incidents' ? t('Histórico de ocorrências', 'Incident history') : t('Pedidos', 'Orders')}</h2>
          <div className="eco-filters">
            <label><Search /> {t('Buscar pedido ou destino', 'Search order or destination')}<input type="search" value={query} onChange={event => { setQuery(event.target.value); setLimit(8) }} /></label>
            <label>{t('Status', 'Status')}<select value={filter} onChange={event => { setFilter(event.target.value); setLimit(8) }}>
              <option value="all">{t('Todos', 'All')}</option><option value="confirmed">{t('Confirmado', 'Confirmed')}</option>
              <option value="preparing">{t('Em preparação', 'In preparation')}</option><option value="ready_for_collection">{t('Pronto para coleta', 'Ready for pickup')}</option>
              <option value="in_transit">{t('Em trânsito', 'In transit')}</option><option value="incidents">{t('Interrompidos', 'Interrupted')}</option><option value="closed">{t('Encerrados', 'Closed')}</option>
            </select></label>
            {tab === 'incidents' && <label>{t('Gravidade', 'Severity')}<select value={severity} onChange={event => setSeverity(event.target.value)}>
              <option value="all">{t('Todas', 'All')}</option><option value="high">{t('Alta', 'High')}</option><option value="moderate">{t('Moderada', 'Moderate')}</option>
            </select></label>}
          </div>
          {!queue.length ? <Empty>{t('Nenhum pedido nesta seleção. Crie um pedido no app do consumidor ou altere os filtros.', 'No orders match. Create an order in the consumer app or change the filters.')}</Empty>
            : <div className="eco-table-wrap"><table><thead><tr><th scope="col">{t('Pedido', 'Order')}</th><th scope="col">{t('Status', 'Status')}</th><th scope="col">{t('Recebimento', 'Destination')}</th></tr></thead>
              <tbody>{queue.slice(0, limit).map(item => <tr key={item.id} data-selected={item.id === order?.id}>
                <th scope="row"><button aria-pressed={item.id === order?.id} onClick={() => choose(item.id)}>{shortId(item.id)}</button></th>
                <td><Status order={item} />{item.incident && <small>{issueSeverity(item.incident) === 'high' ? t('Prioridade alta', 'High priority') : t('Prioridade moderada', 'Moderate priority')}</small>}</td>
                <td>{addresses[item.address].name}</td>
              </tr>)}</tbody></table></div>}
          {queue.length > limit && <button onClick={() => setLimit(count => count + 8)}>{t('Ver mais pedidos', 'Show more orders')}</button>}
          <a className="eco-text-link" href="/?demo=consumer">{t('Abrir app do consumidor', 'Open consumer app')} <ArrowUpRight /></a>
        </section>
        {order && <section className="eco-panel eco-detail" aria-label={t('Detalhes do pedido', 'Order details')}>
          <div className="eco-detail-head"><h2>{shortId(order.id)}</h2><Status order={order} /></div>
          <p><Clock3 /> {deliveries[order.modality].eta} · {order.modality === 'drone' ? t('Entrega aérea', 'Aerial delivery') : t('Convencional', 'Conventional')}</p>
          <ul className="eco-items">{menu.filter(item => order.cart[item.id]).map(item =>
            <li key={item.id}>{order.cart[item.id]} × {product(item).name}</li>)}</ul>
          <p>{t('Total simulado', 'Simulated total')} · {new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' }).format(totals(order.cart, order.modality).total / 100)}</p>
          {order.incident && <Alert>{t(...issueLabels[order.incident])} · {t('Status compartilhado com consumidor e restaurante.', 'Status shared with consumer and restaurant.')}</Alert>}
          {order.recovery === 'none' && <>
            {!operations && order.stage === 'preparing' && <fieldset className="eco-checks"><legend><PackageCheck /> {t('Checklist da embalagem', 'Packaging checklist')}</legend>
              {checks.map((check, index) => <label key={check}><input type="checkbox" checked={order.checklist.includes(check)}
                onChange={event => void dispatch({ type: 'check', check, value: event.target.checked })} />
                {[t('Embalagem lacrada', 'Packaging sealed'), t('Pedido identificado', 'Order identified'), t('Carga compatível no cenário', 'Payload compatible in scenario')][index]}</label>)}</fieldset>}
            {advance && <button className="eco-primary" disabled={(order.stage === 'preparing' && order.checklist.length !== checks.length) ||
              (order.modality === 'drone' && (order.stage === 'ready_for_collection' && !workspace.station || order.stage === 'preparing' && !stationAvailable))}
              onClick={() => void dispatch({ type: 'advance' })}>{advanceLabel}</button>}
            {isActive(order) && order.modality === 'drone' && Boolean(eligibleIssues?.length) && <form className="eco-action-form" onSubmit={event => {
              event.preventDefault(); if (issue) void dispatch({ type: 'interrupt', incident: issue })
            }}><label>{t('Tipo de ocorrência', 'Incident type')}<select value={issue} onChange={event => setIssue(event.target.value as Incident | '')}>
              <option value="">{t('Selecione', 'Select')}</option>{eligibleIssues?.map(value => <option key={value} value={value}>{t(...issueLabels[value])}</option>)}
            </select></label><button disabled={!issue}>{t('Registrar ocorrência', 'Report incident')}</button></form>}
          </>}
          {operations && order.recovery === 'interrupted' && <form className="eco-action-form" onSubmit={event => {
            event.preventDefault(); void dispatch({ type: 'resolve', note: note.trim() })
          }}><label>{t('Decisão simulada de recuperação', 'Simulated recovery decision')}<textarea required maxLength={160} placeholder={t('Use apenas informações fictícias', 'Use fictional information only')} value={note} onChange={event => setNote(event.target.value)} /></label>
            <button disabled={!note.trim() || (order.incident === 'station' && !workspace.station)}>{t('Registrar recuperação', 'Record recovery')}</button></form>}
          {order.financial !== 'simulated' && <p>{order.financial === 'refunded' ? t('Reembolso simulado concluído', 'Simulated refund completed') : t('Reembolso simulado pendente', 'Simulated refund pending')}</p>}
          {operations && order.financial === 'refund_pending' && <button onClick={() => void dispatch({ type: 'refund' })}>{t('Concluir reembolso simulado', 'Complete simulated refund')}</button>}
          <details><summary>{t('Histórico de eventos', 'Event history')}</summary><EventHistory history={order.history} /></details>
          <details><summary>{t('Suporte demonstrativo', 'Demo support')}</summary><p>{t('Use o identificador do pedido para consultar o histórico compartilhado.', 'Use the order ID to review the shared history.')}</p></details>
        </section>}
      </div>
    </>}
  </>
}
