import { addresses, stages, startOrder, updateOrder } from '../demo/order'
import type { Address, Cart, Modality, Order, OrderEvent } from '../demo/order'

export const checks = ['sealed', 'identified', 'compatible'] as const
export type Check = typeof checks[number]
export const incidents = ['station', 'packaging', 'weather', 'area', 'absent', 'unconfirmed'] as const
export type Incident = typeof incidents[number]
export type Actor = 'consumer' | 'restaurant' | 'operations' | 'simulator'
export type Action =
  | { type: 'place'; address: Address; cart: Cart; modality: Modality; consent: boolean }
  | { type: 'check'; check: Check; value: boolean }
  | { type: 'interrupt'; incident: Incident }
  | { type: 'resolve'; note: string }
  | { type: 'receive'; confirmed: boolean }
  | { type: 'rate'; rating: number }
  | { type: 'advance' | 'fallback' | 'cancel' | 'refund' }

export type Event = {
  id: string; orderId: string; version: number; at: string; actor: Actor; action: Action
}
export type Delivery = Order & {
  id: string; version: number; address: Address; cart: Cart; checklist: Check[]
  incident?: Incident; rating?: number; history: Event[]
}
export type Workspace = { schema: 1; station: boolean; orders: Delivery[]; consumerId?: string }
export const emptyWorkspace: Workspace = { schema: 1, station: true, orders: [] }
export const capacity = 2

export function occupied(workspace: Workspace) {
  return workspace.orders.filter(order =>
    order.modality === 'drone' && order.stage === 'ready_for_collection' && order.recovery !== 'cancelled').length
}

export function applyEvent(workspace: Workspace, event: Event): Workspace {
  if (workspace.orders.some(order => order.history.some(entry => entry.id === event.id))) return workspace
  const order = workspace.orders.find(item => item.id === event.orderId)
  const { action, actor } = event
  if (action.type === 'place') {
    if (workspace.consumerId || order || actor !== 'consumer' || event.version !== 1) return workspace
    const initial = startOrder(action.address, action.cart, action.modality, action.consent)
    if (!initial || (initial.modality === 'drone' && (!workspace.station || occupied(workspace) >= capacity))) return workspace
    const next: Delivery = { ...initial, id: event.orderId, version: 1, address: action.address,
      cart: action.cart, checklist: [], history: [event] }
    return { ...workspace, orders: [next, ...workspace.orders], consumerId: next.id }
  }
  if (!order || event.version !== order.version + 1) return workspace
  const change = transition(workspace, order, actor, action)
  if (!change) return workspace
  const next = { ...order, ...change, version: event.version, history: [...order.history, event] }
  return { ...workspace, orders: workspace.orders.map(item => item.id === order.id ? next : item) }
}

function transition(workspace: Workspace, order: Delivery, actor: Actor, action: Exclude<Action, { type: 'place' }>): Partial<Delivery> | undefined {
  const partner = actor === 'restaurant' || actor === 'simulator'
  const ops = actor === 'operations' || actor === 'simulator'
  const active = order.recovery === 'none' && order.stage !== 'delivered'
  if (action.type === 'check') {
    if (!partner || !active || order.stage !== 'preparing' || order.checklist.includes(action.check) === action.value) return
    return { checklist: action.value ? [...order.checklist, action.check] : order.checklist.filter(check => check !== action.check) }
  }
  if (action.type === 'rate') {
    if (actor !== 'consumer' || order.stage !== 'delivered' || order.rating || !Number.isInteger(action.rating) || action.rating < 1 || action.rating > 5) return
    return { rating: action.rating }
  }
  if (action.type === 'resolve') {
    if (!ops || order.recovery !== 'interrupted' || !action.note.trim() || (order.incident === 'station' && !workspace.station)) return
    return { recovery: 'none', incident: undefined,
      ...(order.incident === 'packaging' ? { stage: 'preparing', checklist: [] } : {}),
      ...(order.stage === 'awaiting_receipt' ? { stage: 'in_transit' } : {}) }
  }
  if (action.type === 'interrupt') {
    if (!active || order.modality !== 'drone') return
    if (actor === 'restaurant' && !['station', 'packaging'].includes(action.incident)) return
    if (!ops && actor !== 'restaurant') return
    const index = stages.indexOf(order.stage)
    if (['station', 'packaging'].includes(action.incident) && (index < 1 || index > 2)) return
    if (['area', 'absent', 'unconfirmed'].includes(action.incident) && index < 4) return
    if (action.incident === 'unconfirmed' && order.stage !== 'awaiting_receipt') return
    return { recovery: 'interrupted', incident: action.incident }
  }
  if (action.type === 'advance') {
    const index = stages.indexOf(order.stage)
    if (index < 2 ? !partner : !ops) return
    if (order.stage === 'preparing' && actor !== 'simulator' && order.checklist.length !== checks.length) return
    if (order.modality === 'drone' && (index === 1 || index === 2) &&
      (!workspace.station || !addresses[order.address].eligible || (index === 1 && occupied(workspace) >= capacity))) return
  }
  if (action.type === 'receive' && (actor !== 'consumer' || !action.confirmed)) return
  if ((action.type === 'fallback' || action.type === 'cancel') && actor !== 'consumer') return
  if (action.type === 'refund' && !ops) return
  const type: OrderEvent = action.type
  const next = updateOrder(order, type)
  if (next === order) return
  if (type === 'fallback') return { ...next, incident: undefined, checklist: [] }
  return { ...next, ...(type === 'advance' && order.stage === 'preparing' ? { checklist: [...checks] } : {}) }
}
