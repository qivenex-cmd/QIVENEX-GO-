'use dom'

import type { DOMProps } from 'expo/dom'
import { useEffect, useRef } from 'react'
import { createCityMusic } from '../../lib/scene/cityMusic'
import { createStage, type ModelId, type StageFiles } from '../../lib/scene/vehicleStage'

/** Metro hands assets over as a plain address or as an object, depending on where it runs. */
const address = (asset: unknown) => (typeof asset === 'string' ? asset : (asset as { uri: string }).uri)
const FILES: StageFiles = {
  models: {
    bike: address(require('../../../assets/models/bike.glb')),
    keke: address(require('../../../assets/models/keke.glb')),
    car: address(require('../../../assets/models/car.glb')),
  },
  people: {
    rider: address(require('../../../assets/people/rider.glb')),
    shopper: address(require('../../../assets/people/shopper.glb')),
    customer: address(require('../../../assets/people/customer.glb')),
  },
  asphalt: address(require('../../../assets/road/asphalt.webp')),
  asphaltNormal: address(require('../../../assets/road/asphalt-normal.webp')),
  earth: address(require('../../../assets/road/earth.webp')),
  sky: address(require('../../../assets/road/sky.webp')),
}
/** Melts the edges of the scene into the page. */
const FADE = 'linear-gradient(to bottom, transparent 0%, #000 16%, #000 84%, transparent 100%)'

interface Props {
  id: ModelId
  /** Load the other vehicles too, so swiping is instant. */
  all: boolean
  music: boolean
  /** Told once a vehicle is on the road, so the still picture behind it can go. */
  onReady: (id: ModelId) => Promise<void>
  dom?: DOMProps
}

export default function Vehicle3D({ id, all, music, onReady }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<ReturnType<typeof createStage> | null>(null)
  const band = useRef<ReturnType<typeof createCityMusic> | null>(null)

  useEffect(() => {
    // Phones without 3D support keep the still picture.
    try {
      stage.current = createStage(canvas.current!, FILES)
    } catch {
      return
    }
    return () => {
      stage.current?.dispose()
      stage.current = null
    }
  }, [])

  useEffect(() => {
    let live = true
    stage.current?.show(id).then((axles) => {
      if (!live) return
      canvas.current!.dataset.axles = String(axles)
      void onReady(id)
      if (all) stage.current?.preload(['bike', 'keke', 'car'])
    }, () => {})
    return () => { live = false }
    // Only a new vehicle should start a drive.
  }, [id])

  // Nothing is created until the person turns music on.
  useEffect(() => {
    if (!music && !band.current) return
    try {
      band.current ??= createCityMusic()
      band.current.set(music)
      canvas.current!.dataset.music = String(music)
    } catch { /* No audio on this device. */ }
  }, [music])
  useEffect(() => () => {
    band.current?.dispose()
    band.current = null
  }, [])

  return <canvas ref={canvas} aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', maskImage: FADE, WebkitMaskImage: FADE }} />
}
