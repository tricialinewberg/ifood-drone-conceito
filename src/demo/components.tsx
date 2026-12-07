import { useLanguage } from '../ecosystem/language'
import { useCatalog } from '../ecosystem/catalog'
import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Minus, Plus, X } from 'lucide-react'
import { totals } from './order'
import type { Cart, Modality } from './order'

export function DetailDialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const { t } = useLanguage()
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
    <header><h2 id="detail-title">{title}</h2><button className="dr-icon-button" onClick={dismiss} aria-label={t('Fechar detalhes', 'Close details')}><X /></button></header>
    {children}
  </dialog>
}

export function Stepper({ name, quantity, full, change }: {
  name: string; quantity: number; full: boolean; change: (delta: 1 | -1) => void
}) {
  const { t } = useLanguage()
  return <div className="dr-stepper">
    <button aria-label={t(`Diminuir quantidade de ${name}`, `Decrease quantity of ${name}`)} disabled={!quantity} onClick={() => change(-1)}><Minus /></button>
    <output aria-label={t(`Quantidade de ${name}`, `Quantity of ${name}`)}>{quantity}</output>
    <button aria-label={t(`Aumentar quantidade de ${name}`, `Increase quantity of ${name}`)} disabled={full} onClick={() => change(1)}><Plus /></button>
  </div>
}

export function Summary({ cart, modality, children }: { cart: Cart; modality: Modality; children?: ReactNode }) {
  const { t } = useLanguage()
  const { price } = useCatalog()
  const { subtotal, fee, total } = totals(cart, modality)
  return <section className="dr-panel dr-summary" aria-labelledby="summary-title">
    <h2 id="summary-title">{t('Resumo do pedido', 'Order summary')}</h2>
    <dl><div><dt>Subtotal</dt><dd>{price(subtotal)}</dd></div>
      <div><dt>{t('Entrega', 'Delivery')}</dt><dd>{price(fee)}</dd></div>
      <div className="dr-total"><dt>{t('Total simulado', 'Simulated total')}</dt><dd>{price(total)}</dd></div></dl>
    {children}
  </section>
}

export function NextButton({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button className="dr-primary" onClick={onClick} disabled={disabled}>{children}<ArrowRight aria-hidden="true" /></button>
}
