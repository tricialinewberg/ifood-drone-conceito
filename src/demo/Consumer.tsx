import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ChevronRight, Clock3, MapPin, Drone, ShoppingBag, Store, Truck } from 'lucide-react'
import { DetailDialog, NextButton, Stepper, Summary } from './components'
import Tracking from './Tracking'
import { addresses, changeCart, deliveries, maxItems, menu, startOrder, totals } from './order'
import type { Address, Cart, Modality, Product } from './order'
import './consumer.css'
import { useCatalog } from '../ecosystem/catalog'
import { leaveOrder, send, useWorkspace } from '../ecosystem/store'
import { capacity, occupied } from '../ecosystem/domain'
import { Navigation } from '../ecosystem/navigation'
import { useLanguage } from '../ecosystem/language'

type Screen = 'menu' | 'cart' | 'checkout' | 'tracking'


export default function Consumer() {
  const { price, product: textFor, delivery: deliveryName } = useCatalog()
  const { locale, t } = useLanguage()
  useEffect(() => { document.documentElement.lang = locale }, [locale])
  const screenNames = { menu: t('Cardápio', 'Menu'), cart: t('Sua sacola', 'Your bag'), checkout: t('Finalizar pedido', 'Checkout'), tracking: t('Acompanhar pedido', 'Track order') }
  const workspace = useWorkspace()
  const order = workspace.orders.find(item => item.id === workspace.consumerId)
  const stationOpen = workspace.station && occupied(workspace) < capacity
  const [requestedScreen, setScreen] = useState<Screen>('menu')
  const screen = order ? 'tracking' : requestedScreen === 'tracking' ? 'menu' : requestedScreen
  const [error, setError] = useState(false)
  const [address, setAddress] = useState<Address | ''>('')
  const [cart, setCart] = useState<Cart>({})
  const [detail, setDetail] = useState<Product | null>(null)
  const [modality, setModality] = useState<Modality>('drone')
  const [consent, setConsent] = useState(false)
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
    setModality(value && (!addresses[value].eligible || !stationOpen) ? 'ground' : 'drone')
    setConsent(false)
  }

  async function confirm() {
    if (!address) return
    const accepted = await send('consumer', { type: 'place', address, cart, modality, consent })
    setError(!accepted)
    if (accepted) navigate('tracking')
  }

  async function reset() {
    if (order && !await leaveOrder(order.id)) return
    setCart({})
    selectAddress('')
    navigate('menu')
  }

  const addressField = <div className="dr-address">
    <MapPin aria-hidden="true" />
    <div><label htmlFor="dr-address">{t('Local de recebimento','Receiving location')}</label>
      <select id="dr-address" value={address} onChange={event => selectAddress(event.target.value as Address | '')}>
        <option value="">{t('Selecione um endereço','Select an address')}</option>
        {Object.entries(addresses).map(([key, place]) => <option value={key} key={key}>{place.name}</option>)}
      </select>
      {selected && <p className="dr-address-selected">{selected.address}</p>}
      <p role="status">{selected?.eligible && stationOpen ? t('Entrega por drone disponível.','Drone delivery available.') : selected
        ? t('Entrega por drone indisponível. Você pode escolher a entrega convencional.','Drone delivery is unavailable. You can choose conventional delivery.')
        : t('Selecione um endereço para consultar as modalidades disponíveis.','Select an address to check delivery options.')}</p>
    </div>
  </div>

  return <div className="dr-demo">
    <Navigation active="consumer" />
    <main className="dr-wrap dr-main" id="eco-main" tabIndex={-1}>
      {screen !== 'menu' && screen !== 'tracking' && <button className="dr-back dr-return" onClick={() => navigate(screen === 'cart' ? 'menu' : 'cart')}><ArrowLeft /> {screen === 'cart' ? screenNames.menu : t('Sacola','Bag')}</button>}
      {screen === 'menu' ? <>
        <section className="dr-hero">
          <div className="dr-hero-copy">
            <p className="dr-kicker"><Store /> { t('Hamburgueria artesanal','Artisan burger restaurant') }</p>
            <h1 tabIndex={-1} ref={heading}>Casa do Sabor</h1>
            <p>{t('Da cozinha até você, direto pelo ar.','From the kitchen to you, direct by air.')}</p>
            <div className="dr-hero-detail"><Clock3 /> { t('Estimativa aérea de 20–30 min','Estimated air delivery in 20–30 min') }</div>
          </div>
        </section>
        {addressField}
        <div className="dr-menu-heading"><div><h2>{t('Cardápio','Menu')}</h2><p>{t(`Escolha até ${maxItems} itens neste pedido simulado.`, `Choose up to ${maxItems} items for this simulated order.`)}</p></div>
          <button className="dr-bag" onClick={() => navigate('cart')}><ShoppingBag /> {t('Sacola', 'Bag')} <span>{items}</span></button>
        </div>
        <div className="dr-menu-grid">{menu.map(product => <article className="dr-product" key={product.id}>
          <button className="dr-product-photo" aria-label={t(`Ver detalhes de ${textFor(product).name}`, `View details for ${textFor(product).name}`)} onClick={event => { detailTrigger.current = event.currentTarget; setDetail(product) }}>
            <img src={`/images/menu/${product.image}`} alt="" loading={product.id === 'burger' ? 'eager' : 'lazy'} />
          </button>
          <div className="dr-product-copy">
            <p className="dr-category">{textFor(product).category}</p>
            <h3>{textFor(product).name}</h3><p>{textFor(product).description}</p>
            <div className="dr-product-actions"><strong>{price(product.price)}</strong>
              <Stepper name={textFor(product).name} quantity={cart[product.id] ?? 0} full={full} change={delta => setCart(previous => changeCart(previous, product.id, delta))} />
            </div>
          </div>
        </article>)}</div>
        <div className="dr-cart-bar"><p role="status">{items ? t(`${items} de ${maxItems} itens na sacola`, `${items} of ${maxItems} items in the bag`) : t('Sua sacola está vazia','Your bag is empty')}</p>
          {!!items && <NextButton onClick={() => navigate('cart')}>{t('Ver sacola', 'View bag')} · {price(subtotal)}</NextButton>}
        </div>
      </> : <h1 className="dr-page-title" tabIndex={-1} ref={heading}>{screenNames[screen]}</h1>}

      {screen === 'cart' && <div className="dr-split">
        <section className="dr-panel"><h2>{t('Itens da Casa do Sabor','Items from Casa do Sabor')}</h2>
          {!items && <p>{t('Sua sacola está vazia. Escolha seus itens no cardápio.','Your bag is empty. Choose items from the menu.')}</p>}
          {menu.filter(product => cart[product.id]).map(product => <div className="dr-cart-item" key={product.id}>
            <img src={`/images/menu/${product.image}`} alt="" loading={product.id === 'burger' ? 'eager' : 'lazy'} />
            <div><strong>{textFor(product).name}</strong><p>{price(product.price)} {t('por unidade', 'each')}</p></div>
            <Stepper name={textFor(product).name} quantity={cart[product.id] ?? 0} full={full} change={delta => { setCart(previous => changeCart(previous, product.id, delta)); setConsent(false) }} />
          </div>)}
        </section>
        <Summary cart={cart} modality={modality}>
          <NextButton disabled={!items} onClick={() => { setConsent(false); navigate('checkout') }}>{t('Ir para checkout','Go to checkout')}</NextButton>
        </Summary>
      </div>}

      {screen === 'checkout' && <div className="dr-split">
        <div className="dr-checkout">{addressField}
          <fieldset className="dr-panel dr-options"><legend>{t('Modalidade de entrega','Delivery option')}</legend>
            {(Object.keys(deliveries) as Modality[]).map(key => {
              const delivery = deliveries[key]
              const Icon = key === 'drone' ? Drone : Truck
              const disabled = !selected || (key === 'drone' && (!selected.eligible || !stationOpen))
              return <label className="dr-option" key={key}>
                <input type="radio" name="delivery" checked={modality === key && !disabled} disabled={disabled} onChange={() => { setModality(key); setConsent(false) }} />
                <Icon /><span><strong>{deliveryName(key)}</strong><small>{disabled ? t('Indisponível para a seleção atual','Unavailable for this address or station') : `${delivery.eta} · ${price(delivery.fee)}`}</small></span>
              </label>
            })}
          </fieldset>
          <section className="dr-panel"><h2>{t('Pagamento simulado','Simulated payment')}</h2><p>{t('Nenhum valor será cobrado.','You will not be charged.')}</p>
            <label className="dr-check"><input type="checkbox" disabled={!selected} checked={consent} onChange={event => setConsent(event.target.checked)} />
              <span>{t('Concordo com o valor, o prazo e a modalidade selecionada.', 'I agree to the price, delivery estimate and selected option.')}{modality === 'drone' && t(' Vou aguardar a liberação segura antes de retirar o pedido.',' I will wait for safe release before collecting my order.')}</span>
            </label>
          </section>
        </div>
        <Summary cart={cart} modality={modality}>
          {error && <p role="alert">{t('O pedido não foi registrado. Confira a disponibilidade e tente novamente.', 'The order could not be saved. Check availability and try again.')}</p>}
          <NextButton disabled={!startOrder(address, cart, modality, consent) || (modality === 'drone' && !stationOpen)} onClick={confirm}>{t('Confirmar pedido simulado','Confirm simulated order')}</NextButton>
        </Summary>
      </div>}

      {screen === 'tracking' && order && <Tracking key={order.id} order={order} reset={reset} />}
    </main>
    <footer className="dr-wrap dr-footer">{t('Conceito independente, sem vínculo com o iFood. Restaurante, endereços, preços e eventos fictícios. Nenhum pedido, pagamento ou voo real.','Independent concept with no iFood affiliation. Restaurant, addresses, prices and events are fictional. No real orders, payments or flights.')}</footer>
    {detail && <DetailDialog title={textFor(detail).name} close={closeDetail}>
      <img className="dr-detail-photo" src={`/images/menu/${detail.image}`} alt="" />
      <p>{textFor(detail).description}</p><p className="dr-muted">{textFor(detail).ingredients}</p><strong>{price(detail.price)}</strong>
      <div className="dr-detail-action"><button className="dr-primary" disabled={full} onClick={() => {
        setCart(previous => changeCart(previous, detail.id, 1)); closeDetail()
      }}>{t('Adicionar à sacola','Add to bag')} <ChevronRight /></button>
      {full && <p>{t(`Você atingiu o limite de ${maxItems} itens.`, `You reached the ${maxItems}-item limit.`)}</p>}</div>
    </DetailDialog>}
  </div>
}
