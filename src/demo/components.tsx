import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Minus, Plus, X } from 'lucide-react'
import { money, totals } from './order'
import type { Cart, Modality } from './order'

export function DetailDialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])
  function dismiss() {
    dialog.current?.close()
    close()
  }
  return <dialog ref={dialog} className="dr-dialog" aria-labelledby="detail-title"
    onCancel={event => { event.preventDefault(); dismiss() }}>
    <header><h2 id="detail-title">{title}</h2><button className="dr-icon-button" onClick={dismiss} aria-label="Fechar detalhes"><X /></button></header>
    {children}
  </dialog>
}

export function Stepper({ name, quantity, full, change }: {
  name: string; quantity: number; full: boolean; change: (delta: 1 | -1) => void
}) {
  return <div className="dr-stepper">
    <button aria-label={`Diminuir quantidade de ${name}`} disabled={!quantity} onClick={() => change(-1)}><Minus /></button>
    <output aria-label={`Quantidade de ${name}`}>{quantity}</output>
    <button aria-label={`Aumentar quantidade de ${name}`} disabled={full} onClick={() => change(1)}><Plus /></button>
  </div>
}

export function Summary({ cart, modality, children }: { cart: Cart; modality: Modality; children?: ReactNode }) {
  const { subtotal, fee, total } = totals(cart, modality)
  return <section className="dr-panel dr-summary" aria-labelledby="summary-title">
    <h2 id="summary-title">Resumo do pedido</h2>
    <dl><div><dt>Subtotal</dt><dd>{money(subtotal)}</dd></div>
      <div><dt>Entrega</dt><dd>{money(fee)}</dd></div>
      <div className="dr-total"><dt>Total simulado</dt><dd>{money(total)}</dd></div></dl>
    {children}
  </section>
}

export function NextButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button className="dr-primary" onClick={onClick} disabled={disabled}>{children}<ArrowRight aria-hidden="true" /></button>
}
