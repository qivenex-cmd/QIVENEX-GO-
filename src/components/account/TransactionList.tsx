import { naira } from '../../lib/pricing'
import { useApp } from '../../state/app'
import { Facts } from '../ui/pieces'

export function TransactionList({ limit }: { limit?: number }) {
  const { transactions } = useApp()
  return <Facts rows={transactions.slice(0, limit).map((t) => [t.label, `${t.amount < 0 ? '-' : '+'}${naira(Math.abs(t.amount))}`])} />
}
