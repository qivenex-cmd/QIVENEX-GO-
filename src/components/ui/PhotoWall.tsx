import { Image, type ImageSource } from 'expo-image'
import { useEffect, useRef, useState } from 'react'
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native'
import { useCalm } from './useCalm'

const GAP = 10
const SHAPE = 0.85
/** Points a second for each column. Above zero moves down, below zero moves up. */
const SPEEDS = [24, -20, 28]

/** Columns of photos that glide without end: the outer two down, the middle one up. */
export function PhotoWall({ photos, moving }: { photos: ImageSource[]; moving: boolean }) {
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 })
  const calm = useCalm()
  const tile = (width - GAP * (SPEEDS.length + 1)) / SPEEDS.length
  return (
    <View style={styles.wall} onLayout={(e) => setSize(e.nativeEvent.layout)}>
      {width > 0 && SPEEDS.map((speed, c) => (
        <Column key={c} photos={photos.filter((_, i) => i % SPEEDS.length === c)} width={tile} room={height} speed={speed} moving={moving && !calm} />
      ))}
    </View>
  )
}

function Column({ photos, width, room, speed, moving }: { photos: ImageSource[]; width: number; room: number; speed: number; moving: boolean }) {
  const step = Math.round(width / SHAPE) + GAP
  /** One full set of photos. Moving by exactly this much looks like not moving at all, so the loop has no seam. */
  const set = step * photos.length
  const copies = Math.ceil(room / set) + 1
  const at = useRef(new Animated.Value(0)).current
  const reached = useRef(0)

  useEffect(() => {
    if (!moving) return
    let live = true
    // Carries on from where it stopped, then goes round for ever.
    const round = (from: number) => {
      at.setValue(from)
      Animated.timing(at, { toValue: 1, duration: ((1 - from) * set * 1000) / Math.abs(speed), easing: Easing.linear, useNativeDriver: Platform.OS !== 'web', isInteraction: false })
        .start(({ finished }) => { if (finished && live) round(0) })
    }
    round(reached.current)
    return () => {
      live = false
      at.stopAnimation((v) => { reached.current = v % 1 })
    }
  }, [moving, set, speed, at])

  const translateY = at.interpolate({ inputRange: [0, 1], outputRange: speed < 0 ? [0, -set] : [-set, 0] })
  return (
    <Animated.View style={{ width, transform: [{ translateY }] }}>
      {Array.from({ length: copies }, (_, n) => photos.map((photo, i) => (
        <Image key={`${n}-${i}`} source={photo} contentFit="cover" recyclingKey={`${n}-${i}`} style={{ width, height: step - GAP, marginBottom: GAP, borderRadius: 18 }} accessible={false} />
      )))}
    </Animated.View>
  )
}

const styles = StyleSheet.create({ wall: { flex: 1, flexDirection: 'row', gap: GAP, paddingHorizontal: GAP, overflow: 'hidden' } })
