import { deliveries, money } from '../demo/order'
import type { Modality, Product } from '../demo/order'
import { useLanguage } from './language'

const products = {
  burger: { name: 'House Burger', category: 'Burger', description: 'Grilled burger, cheese, fresh salad and house sauce on a brioche bun.', ingredients: 'Contains wheat, milk and eggs.' },
  fries: { name: 'Crispy fries', category: 'Side', description: 'Golden, salted fries, crispy outside and soft inside.', ingredients: 'Individual serving.' },
  lemonade: { name: 'House lemonade', category: 'Drink', description: 'Chilled citrus lemonade in a 300 ml bottle.', ingredients: 'Contains lime, water and sugar.' },
}

export function useCatalog() {
  const { locale } = useLanguage()
  return {
    price: (cents: number) => money(cents, locale),
    product: (item: Product) => locale === 'en' ? products[item.id] : item,
    delivery: (modality: Modality) => locale === 'en'
      ? modality === 'drone' ? 'Drone delivery' : 'Conventional delivery' : deliveries[modality].name,
  }
}
