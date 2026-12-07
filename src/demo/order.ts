export const stages = [
  'confirmed', 'preparing', 'ready_for_collection', 'collected',
  'in_transit', 'awaiting_receipt', 'delivered',
] as const

export type Stage = typeof stages[number]
export type Modality = 'drone' | 'ground'
export type Order = {
  stage: Stage
  modality: Modality
  recovery: 'none' | 'interrupted' | 'cancelled'
  financial: 'simulated' | 'refund_pending' | 'refunded'
}

export const deliveries = {
  drone: { name: 'Entrega por drone', eta: '20–30 min', fee: 690 },
  ground: { name: 'Entrega convencional', eta: '45–60 min', fee: 690 },
} satisfies Record<Modality, { name: string; eta: string; fee: number }>

export const addresses = {
  jardim: { name: 'Casa Jardim', address: 'Rua dos Ipês, 120 · Jardim Aurora', eligible: true },
  centro: { name: 'Edifício Centro', address: 'Av. Central, 480 · Centro', eligible: false },
}
export type Address = keyof typeof addresses

export const menu = [
  { id: 'burger', name: 'Burger da Casa', category: 'Hambúrguer', price: 3290, image: 'burger.jpg',
    description: 'Hambúrguer grelhado, queijo, salada fresca e molho da casa no pão brioche.',
    ingredients: 'Contém trigo, leite e ovos.' },
  { id: 'fries', name: 'Batata crocante', category: 'Acompanhamento', price: 1490, image: 'fries.jpg',
    description: 'Batatas douradas, crocantes por fora e macias por dentro, com sal.',
    ingredients: 'Porção individual.' },
  { id: 'lemonade', name: 'Limonada da Casa', category: 'Bebida', price: 890, image: 'lemonade.jpg',
    description: 'Limonada cítrica servida gelada. Garrafa de 300 ml.',
    ingredients: 'Contém limão, água e açúcar.' },
] as const

export type Product = typeof menu[number]
export type Cart = Partial<Record<Product['id'], number>>
export const maxItems = 2
export const money = (cents: number, locale = 'pt-BR') =>
  new Intl.NumberFormat(locale, { style: 'currency', currency: 'BRL' }).format(cents / 100)

export function totals(cart: Cart, modality: Modality) {
  const items = menu.reduce((count, { id }) => count + (cart[id] ?? 0), 0)
  const subtotal = menu.reduce((sum, { id, price }) => sum + price * (cart[id] ?? 0), 0)
  const fee = items ? deliveries[modality].fee : 0
  return { items, subtotal, fee, total: subtotal + fee }
}

export function changeCart(cart: Cart, id: Product['id'], delta: 1 | -1): Cart {
  if (delta === 1 && totals(cart, 'drone').items >= maxItems) return cart
  return { ...cart, [id]: Math.max(0, (cart[id] ?? 0) + delta) }
}

export function startOrder(address: Address | '', cart: Cart, modality: Modality, consent: boolean): Order | null {
  if (Object.values(cart).some(quantity => !Number.isInteger(quantity) || quantity < 0)) return null
  const { items } = totals(cart, modality)
  if (!address || !consent || items < 1 || items > maxItems || (modality === 'drone' && !addresses[address].eligible)) return null
  return { stage: 'confirmed', modality, recovery: 'none', financial: 'simulated' }
}

export type OrderEvent = 'advance' | 'interrupt' | 'fallback' | 'cancel' | 'refund' | 'receive'
export function canFallback(order: Order) {
  return order.recovery === 'interrupted' && stages.indexOf(order.stage) < stages.indexOf('collected')
}

export function updateOrder(order: Order, event: OrderEvent): Order {
  if (event === 'refund' && order.financial === 'refund_pending') return { ...order, financial: 'refunded' }
  if (event === 'fallback' && canFallback(order)) return { ...order, modality: 'ground', recovery: 'none', stage: 'confirmed' }
  if (event === 'cancel' && order.recovery === 'interrupted') return { ...order, recovery: 'cancelled', financial: 'refund_pending' }
  if (order.recovery !== 'none' || order.stage === 'delivered') return order
  if (event === 'interrupt' && order.modality === 'drone') return { ...order, recovery: 'interrupted' }
  if (event === 'receive' && order.stage === 'awaiting_receipt') return { ...order, stage: 'delivered' }
  if (event === 'advance' && order.stage !== 'awaiting_receipt') {
    return { ...order, stage: stages[stages.indexOf(order.stage) + 1] }
  }
  return order
}
