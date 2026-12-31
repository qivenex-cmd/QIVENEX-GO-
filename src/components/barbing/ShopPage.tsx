import { useLocalSearchParams } from 'expo-router'
import type { ReactNode } from 'react'
import { shopById, type BarberShop } from '../../data/barbing'
import { Missing } from '../ui/Missing'

export function ShopPage({ children }: { children: (shop: BarberShop) => ReactNode }) {
  const shop = shopById(useLocalSearchParams<{ id: string }>().id)
  return shop ? children(shop) : <Missing what="Shop" />
}
