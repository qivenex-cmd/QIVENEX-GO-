import { PortalPage } from '../../components/portals/PortalPage'
import { KITCHEN } from '../../data/specs/kitchen'

export default function Page() {
  return <PortalPage portal="kitchen" specs={KITCHEN} />
}
