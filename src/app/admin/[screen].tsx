import { PortalPage } from '../../components/portals/PortalPage'
import { ADMIN } from '../../data/specs/admin'

export default function Page() {
  return <PortalPage portal="admin" specs={ADMIN} />
}
