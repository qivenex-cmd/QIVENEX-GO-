import { PortalPage } from '../../components/portals/PortalPage'
import { BARBER } from '../../data/specs/barber'

export default function Page() {
  return <PortalPage portal="barber" specs={BARBER} />
}
