import { PortalPage } from '../../components/portals/PortalPage'
import { SHOP } from '../../data/specs/kitchen'

export default function Page() {
  return <PortalPage portal="shop" specs={SHOP} />
}
