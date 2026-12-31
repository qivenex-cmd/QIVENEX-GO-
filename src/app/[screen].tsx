import { useLocalSearchParams } from 'expo-router'
import { Missing } from '../components/ui/Missing'
import { SpecScreen } from '../components/portals/SpecScreen'
import { CUSTOMER } from '../data/specs/customer'

export default function Page() {
  const { screen } = useLocalSearchParams<{ screen: string }>()
  const spec = CUSTOMER[screen]
  return spec ? <SpecScreen key={screen} spec={spec} /> : <Missing what="Screen" />
}
