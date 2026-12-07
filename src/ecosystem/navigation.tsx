import { BookOpen, ChevronDown, Drone, Grid2X2, ShoppingBag, Store } from 'lucide-react'
import { setLanguage, useLanguage } from './language'
import './ecosystem.css'

const links = [
  ['ecosystem', 'Ecossistema', 'Ecosystem', Grid2X2], ['consumer', 'Consumidor', 'Consumer', ShoppingBag],
  ['restaurant', 'Restaurante', 'Restaurant', Store], ['operations', 'Operação', 'Operations', Drone],
  ['design', 'Biblioteca web', 'Web library', Grid2X2], ['case', 'Case Study', 'Case Study', BookOpen],
] as const

export function Navigation({ active }: { active: string }) {
  const { locale, t } = useLanguage()
  return <header className="eco-nav">
    <a className="eco-skip" href="#eco-main">{t('Pular para o conteúdo', 'Skip to content')}</a>
    <div className="eco-nav-top">
      <a href="/" className="eco-wordmark" aria-label={t('iFood Drone — início', 'iFood Drone — home')}><img src="/images/ifood-logo-white.png" alt="" /><strong>Drone</strong></a>
      <label className="eco-language"><span className="eco-visually-hidden">{t('Idioma', 'Language')}</span><select value={locale} onChange={event => setLanguage(event.target.value === 'en' ? 'en' : 'pt-BR')}>
        <option value="pt-BR">PT</option><option value="en">EN</option>
      </select><ChevronDown aria-hidden="true" /></label>
    </div>
    <nav className="eco-desktop-nav" aria-label={t('Ecossistema', 'Ecosystem')}>{links.map(([route, pt, en, Icon]) =>
      <a key={route} href={`/?demo=${route}`} aria-current={route === active ? 'page' : undefined}><Icon />{t(pt, en)}</a>)}</nav>
    <nav className="eco-mobile-nav" aria-label={t('Navegação do protótipo', 'Prototype navigation')}><label className="eco-mobile-route"><span>{t('Explorar', 'Explore')}</span><select aria-label={t('Página do protótipo', 'Prototype page')} value={active} onChange={event => { window.location.href = `/?demo=${event.target.value}` }}>{links.map(([route, pt, en]) => <option key={route} value={route}>{t(pt, en)}</option>)}</select><ChevronDown aria-hidden="true" /></label></nav>
  </header>
}
