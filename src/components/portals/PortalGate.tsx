import { Redirect, Stack } from 'expo-router'
import type { Role } from '../../lib/orders'
import { useApp } from '../../state/app'
import { color } from '../../theme'

/** Anyone without this role goes to the one shared sign-in page. A demo gate: real access control needs a server. */
export function PortalGate({ role }: { role: Role }) {
  const app = useApp()
  if (app.role !== role) return <Redirect href="/sign-in" />
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: color.base } }} />
}
