import { useLocalSearchParams } from 'expo-router'
import type { ReactNode } from 'react'
import { useApp, type Order } from '../../state/app'
import { Missing } from '../ui/Missing'

/** Looks up the order named in the address, or says it is missing. */
export function OrderPage({ children }: { children: (order: Order) => ReactNode }) {
  const { ref } = useLocalSearchParams<{ ref: string }>()
  const order = useApp().orders.find((o) => o.ref === ref)
  return order ? children(order) : <Missing what="Order" />
}
