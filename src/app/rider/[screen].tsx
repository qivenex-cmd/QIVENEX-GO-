import { PortalPage } from '../../components/portals/PortalPage'
import { RIDER } from '../../data/specs/rider'

export default function Page() {
  return <PortalPage portal="rider" specs={RIDER} />
}
