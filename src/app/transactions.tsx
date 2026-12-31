import { Header } from '../components/ui/controls'
import { Screen } from '../components/ui/Screen'
import { TransactionList } from '../components/account/TransactionList'

export default function Transactions() {
  return (
    <Screen>
      <Header title="Wallet history" />
      <TransactionList />
    </Screen>
  )
}
