import { useLocalSearchParams } from 'expo-router'
import { Missing } from '../../components/ui/Missing'
import { SpecScreen } from '../../components/portals/SpecScreen'
import { MARKET } from '../../data/specs/market'

export default function Page() {
  const { screen } = useLocalSearchParams<{ screen: string }>()
  const spec = MARKET[screen]
  return spec ? <SpecScreen key={screen} spec={spec} /> : <Missing what="Screen" />
}
