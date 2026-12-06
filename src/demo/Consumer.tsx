import { useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, Clock3, MapPin, Drone, ShoppingBag, Store, Truck } from 'lucide-react'
import { DetailDialog, NextButton, Stepper, Summary } from './components'
import Tracking from './Tracking'
import { addresses, changeCart, deliveries, maxItems, menu, money, startOrder, totals } from './order'
import type { Address, Cart, Modality, Order, Product } from './order'
import './consumer.css'

type Screen = 'menu' | 'cart' | 'checkout' | 'tracking'
const screenNames = { menu: 'Cardápio', cart: 'Sua sacola', checkout: 'Finalizar pedido', tracking: 'Acompanhar pedido' }

export default function Consumer() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [address, setAddress] = useState<Address | ''>('')
  const [cart, setCart] = useState<Cart>({})
  const [detail, setDetail] = useState<Product | null>(null)
  const [modality, setModality] = useState<Modality>('drone')
  const [consent, setConsent] = useState(false)
  const [order, setOrder] = useState<Order | null>(null)
  const detailTrigger = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const selected = address ? addresses[address] : null
  const { items, subtotal } = totals(cart, modality)
  const full = items >= maxItems

  function navigate(next: Screen) {
    setScreen(next)
    requestAnimationFrame(() => heading.current?.focus())
  }

  function closeDetail() {
    setDetail(null)
    requestAnimationFrame(() => detailTrigger.current?.focus())
  }

  function selectAddress(value: Address | '') {
    setAddress(value)
    setModality(value && !addresses[value].eligible ? 'ground' : 'drone')
    setConsent(false)
  }

  function confirm() {
    const next = startOrder(address, cart, modality, consent)
    if (next) {
      setOrder(next)
      navigate('tracking')
    }
  }

  function reset() {
    setCart({})
    setOrder(null)
    selectAddress('')
    navigate('menu')
  }

  const addressField = <div className="dr-address">
    <MapPin aria-hidden="true" />
    <div><label htmlFor="dr-address">Local de recebimento</label>
      <select id="dr-address" value={address} onChange={event => selectAddress(event.target.value as Address | '')}>
        <option value="">Selecione um endereço</option>
        {Object.entries(addresses).map(([key, place]) => <option value={key} key={key}>{place.name}</option>)}
      </select>
      {selected && <p className="dr-address-selected">{selected.address}</p>}
      <p role="status">{selected?.eligible ? 'Entrega por drone disponível.' : selected
        ? 'Entrega por drone indisponível. Você pode escolher a entrega convencional.'
        : 'Selecione um endereço para consultar as modalidades disponíveis.'}</p>
    </div>
  </div>

  return <div className="dr-demo">
    <header className="dr-header"><div className="dr-wrap dr-header-inner">
      <a href="/" className="dr-back"><ArrowLeft /> <span>Conceito</span></a>
      <div className="dr-brand"><img src="/images/ifood-logo-white.png" alt="iFood" /> <span>Drone</span></div>
      <span className="dr-demo-label">Simulação</span>
    </div></header>
    <main className="dr-wrap dr-main">
      {screen !== 'menu' && screen !== 'tracking' && <button className="dr-back dr-return" onClick={() => navigate(screen === 'cart' ? 'menu' : 'cart')}><ArrowLeft /> {screen === 'cart' ? 'Cardápio' : 'Sacola'}</button>}
      {screen === 'menu' ? <>
        <section className="dr-hero">
          <div className="dr-hero-copy">
            <p className="dr-kicker"><Store /> Hamburgueria artesanal</p>
            <h1 tabIndex={-1} ref={heading}>Casa do Sabor</h1>
            <p>Da cozinha até você, direto pelo ar.</p>
            <div className="dr-hero-detail"><Clock3 /> Estimativa aérea de 20–30 min</div>
          </div>
        </section>
        {addressField}
        <div className="dr-menu-heading"><div><h2>Cardápio</h2><p>Escolha até {maxItems} itens neste pedido simulado.</p></div>
          <button className="dr-bag" onClick={() => navigate('cart')}><ShoppingBag /> Sacola <span>{items}</span></button>
        </div>
        <div className="dr-menu-grid">{menu.map(product => <article className="dr-product" key={product.id}>
          <button className="dr-product-photo" aria-label={`Ver detalhes de ${product.name}`} onClick={event => { detailTrigger.current = event.currentTarget; setDetail(product) }}>
            <img src={`/images/menu/${product.image}`} alt="" />
          </button>
          <div className="dr-product-copy">
            <p className="dr-category">{product.category}</p>
            <h3>{product.name}</h3><p>{product.description}</p>
            <div className="dr-product-actions"><strong>{money(product.price)}</strong>
              <Stepper name={product.name} quantity={cart[product.id] ?? 0} full={full} change={delta => setCart(previous => changeCart(previous, product.id, delta))} />
            </div>
          </div>
        </article>)}</div>
        <div className="dr-cart-bar"><p role="status">{items ? `${items} de ${maxItems} itens na sacola` : 'Sua sacola está vazia'}</p>
          {!!items && <NextButton onClick={() => navigate('cart')}>Ver sacola · {money(subtotal)}</NextButton>}
        </div>
      </> : <h1 className="dr-page-title" tabIndex={-1} ref={heading}>{screenNames[screen]}</h1>}

      {screen === 'cart' && <div className="dr-split">
        <section className="dr-panel"><h2>Itens da Casa do Sabor</h2>
          {!items && <p>Sua sacola está vazia. Escolha seus itens no cardápio.</p>}
          {menu.filter(product => cart[product.id]).map(product => <div className="dr-cart-item" key={product.id}>
            <img src={`/images/menu/${product.image}`} alt="" />
            <div><strong>{product.name}</strong><p>{money(product.price)} por unidade</p></div>
            <Stepper name={product.name} quantity={cart[product.id] ?? 0} full={full} change={delta => { setCart(previous => changeCart(previous, product.id, delta)); setConsent(false) }} />
          </div>)}
        </section>
        <Summary cart={cart} modality={modality}>
          <NextButton disabled={!items} onClick={() => { setConsent(false); navigate('checkout') }}>Ir para checkout</NextButton>
        </Summary>
      </div>}

      {screen === 'checkout' && <div className="dr-split">
        <div className="dr-checkout">{addressField}
          <fieldset className="dr-panel dr-options"><legend>Modalidade de entrega</legend>
            {(Object.keys(deliveries) as Modality[]).map(key => {
              const delivery = deliveries[key]
              const Icon = key === 'drone' ? Drone : Truck
              const disabled = !selected || (key === 'drone' && !selected.eligible)
              return <label className="dr-option" key={key}>
                <input type="radio" name="delivery" checked={modality === key && !disabled} disabled={disabled} onChange={() => { setModality(key); setConsent(false) }} />
                <Icon /><span><strong>{delivery.name}</strong><small>{disabled ? 'Indisponível para a seleção atual' : `${delivery.eta} · ${money(delivery.fee)}`}</small></span>
              </label>
            })}
          </fieldset>
          <section className="dr-panel"><h2>Pagamento simulado</h2><p>Nenhum valor será cobrado.</p>
            <label className="dr-check"><input type="checkbox" disabled={!selected} checked={consent} onChange={event => setConsent(event.target.checked)} />
              <span>Concordo com o valor, o prazo e a modalidade selecionada.{modality === 'drone' && ' Vou aguardar a liberação segura antes de retirar o pedido.'}</span>
            </label>
          </section>
        </div>
        <Summary cart={cart} modality={modality}>
          <NextButton disabled={!startOrder(address, cart, modality, consent)} onClick={confirm}>Confirmar pedido simulado</NextButton>
        </Summary>
      </div>}

      {screen === 'tracking' && order && selected && <Tracking order={order} setOrder={setOrder} reset={reset} address={selected.address} cart={cart} />}
    </main>
    <footer className="dr-wrap dr-footer">Conceito independente, sem vínculo com o iFood. Restaurante, endereços, preços e eventos fictícios. Nenhum pedido, pagamento ou voo real.</footer>
    {detail && <DetailDialog title={detail.name} close={closeDetail}>
      <img className="dr-detail-photo" src={`/images/menu/${detail.image}`} alt="" />
      <p>{detail.description}</p><p className="dr-muted">{detail.ingredients}</p><strong>{money(detail.price)}</strong>
      <div className="dr-detail-action"><button className="dr-primary" disabled={full} onClick={() => {
        setCart(previous => changeCart(previous, detail.id, 1)); closeDetail()
      }}>Adicionar à sacola <ChevronRight /></button>
      {full && <p>Você atingiu o limite de {maxItems} itens.</p>}</div>
    </DetailDialog>}
  </div>
}
