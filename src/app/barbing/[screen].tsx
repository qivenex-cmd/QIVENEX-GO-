import { useLocalSearchParams } from 'expo-router'
import { Missing } from '../../components/ui/Missing'
import { SpecScreen } from '../../components/portals/SpecScreen'
import { BARBING } from '../../data/specs/barbing'

export default function Page() {
  const { screen } = useLocalSearchParams<{ screen: string }>()
  const spec = BARBING[screen]
  return spec ? <SpecScreen key={screen} spec={spec} /> : <Missing what="Screen" />
}
