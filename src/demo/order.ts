export const stages = ['confirmed','preparing','ready_for_collection','collected','in_transit','awaiting_receipt','delivered'] as const
export type Stage = typeof stages[number]
export const labels: Record<Stage,string> = {confirmed:'Pedido confirmado',preparing:'Em preparação',ready_for_collection:'Pronto para coleta',collected:'Pedido coletado',in_transit:'Em transporte aéreo',awaiting_receipt:'Disponível para recebimento seguro',delivered:'Pedido recebido'}
export type Order = {stage:Stage; incident:boolean; cancelled:boolean; fallback:boolean}
export const initialOrder: Order = {stage:'confirmed',incident:false,cancelled:false,fallback:false}
export function advance(order:Order):Order {
 const index=stages.indexOf(order.stage)
 if(order.incident||order.cancelled||order.fallback||index>=stages.length-2) return order
 return {...order,stage:stages[index+1]}
}
export function receive(order:Order):Order {
 return order.stage==='awaiting_receipt'&&!order.incident&&!order.cancelled&&!order.fallback?{...order,stage:'delivered'}:order
}
