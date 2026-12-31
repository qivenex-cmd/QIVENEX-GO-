import { usePathname } from 'expo-router'
import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { PortalGate } from '../../components/portals/PortalGate'
import { useApp } from '../../state/app'

const IDLE_MINUTES = 5

/** Signs the admin out after five quiet minutes, in case the phone is left open. */
export default function Layout() {
  const { role, setRole } = useApp()
  const path = usePathname()
  const [touch, setTouch] = useState(0)
  useEffect(() => {
    if (role !== 'admin') return
    const timer = setTimeout(() => setRole(null), IDLE_MINUTES * 60_000)
    return () => clearTimeout(timer)
  }, [role, setRole, path, touch])
  return <View style={{ flex: 1 }} onTouchStart={() => setTouch((n) => n + 1)}><PortalGate role="admin" /></View>
}
