import { ArrowLeft, BookOpen, Drone, Grid2X2, ShoppingBag, Store } from 'lucide-react'
import { setLanguage, useLanguage } from './language'
import './ecosystem.css'

const links = [
  ['ecosystem', 'Ecossistema', 'Ecosystem', Grid2X2], ['consumer', 'Consumidor', 'Consumer', ShoppingBag],
  ['restaurant', 'Restaurante', 'Restaurant', Store], ['operations', 'Operação', 'Operations', Drone],
  ['design', 'Design System', 'Design System', Grid2X2], ['case', 'Case Study', 'Case Study', BookOpen],
] as const

export function Navigation({ active }: { active: string }) {
  const { locale, t } = useLanguage()
  return <header className="eco-nav">
    <a className="eco-skip" href="#eco-main">{t('Pular para o conteúdo', 'Skip to content')}</a>
    <div className="eco-nav-top">
      <a href="/" className="eco-wordmark"><ArrowLeft /> iFood <strong>Drone</strong></a>
      <label>{t('Idioma', 'Language')} <select value={locale} onChange={event => setLanguage(event.target.value === 'en' ? 'en' : 'pt-BR')}>
        <option value="pt-BR">Português</option><option value="en">English</option>
      </select></label>
    </div>
    <nav aria-label={t('Ecossistema', 'Ecosystem')}>{links.map(([route, pt, en, Icon]) =>
      <a key={route} href={`/?demo=${route}`} aria-current={route === active ? 'page' : undefined}><Icon />{t(pt, en)}</a>)}</nav>
  </header>
}
