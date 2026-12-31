import { AddressList } from '../components/account/Addresses'
import { Header } from '../components/ui/controls'
import { Screen } from '../components/ui/Screen'

export default function Addresses() {
  return (
    <Screen>
      <Header title="Addresses" />
      <AddressList removable />
    </Screen>
  )
}
