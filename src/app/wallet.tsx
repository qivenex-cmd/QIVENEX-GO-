import { View } from 'react-native'
import { Header } from '../components/ui/controls'
import { Glass } from '../components/ui/Glass'
import { Heading, LinkList } from '../components/ui/pieces'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { TransactionList } from '../components/account/TransactionList'
import { naira } from '../lib/pricing'
import { useApp } from '../state/app'
import { router } from 'expo-router'

export default function Wallet() {
  const { wallet } = useApp()
  return (
    <Screen>
      <Header title="Wallet" />
      <View style={{ gap: 16 }}>
        <Glass tone="warm" radius={28} style={{ padding: 24, gap: 6 }}>
          <T tint="#F1DCCB">Sample balance</T>
          <T size="hero" weight="bold">{naira(wallet)}</T>
          <T size="small" tint="#F1DCCB">Demo money. It has no value.</T>
        </Glass>
        <LinkList items={[{ icon: 'add-circle', label: 'Add money', href: '/add-money' }, { icon: 'paper-plane', label: 'Send money', href: '/send-money' }, { icon: 'arrow-down-circle', label: 'Withdraw', href: '/withdraw' }]} />
        <Heading title="Recent" action="See all" onAction={() => router.push('/transactions')} />
        <TransactionList limit={4} />
      </View>
    </Screen>
  )
}
