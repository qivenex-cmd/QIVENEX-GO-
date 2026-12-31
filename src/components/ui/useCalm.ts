import { useEffect, useState } from 'react'
import { AccessibilityInfo } from 'react-native'

/** True when the person has asked their phone for less movement. */
export function useCalm() {
  const [calm, setCalm] = useState(false)
  useEffect(() => {
    let live = true
    AccessibilityInfo.isReduceMotionEnabled().then((on) => { if (live) setCalm(on) }, () => {})
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setCalm)
    return () => { live = false; listener.remove() }
  }, [])
  return calm
}
