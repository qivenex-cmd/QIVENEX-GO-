'use dom'

import type { DOMProps } from 'expo/dom'
import { useEffect, useRef, type CSSProperties } from 'react'
import { createCityMap, type CityFiles } from '../../lib/scene/cityMap'
import type { ModelId } from '../../lib/scene/garage'

/** Metro hands assets over as a plain address or as an object, depending on where it runs. */
const address = (asset: unknown) => (typeof asset === 'string' ? asset : (asset as { uri: string }).uri)
const FILES: CityFiles = {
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
}

interface Props {
  vehicle: ModelId
  /** Name shown over the place the order comes from. */
  shop: string
  /** Leave out to play a whole delivery over and over. */
  ride?: number
  running: boolean
  onReady: () => Promise<void>
  dom?: DOMProps
}

const pill: CSSProperties = {
  position: 'absolute', left: 0, top: 0, display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 18, whiteSpace: 'nowrap', opacity: 0, transition: 'opacity 250ms', willChange: 'transform',
  font: '600 13px Inter, system-ui, sans-serif', color: '#fff', background: 'rgba(28,21,17,0.86)', border: '1px solid rgba(255,255,255,0.22)', boxShadow: '0 4px 14px rgba(0,0,0,0.3)',
}
const icon = { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: '#FF9A2E', strokeWidth: 2.4, strokeLinecap: 'round', strokeLinejoin: 'round' } as const

export default function Map3D({ vehicle, shop, ride, running, onReady }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [shopLabel, homeLabel, vehicleLabel] = [useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLDivElement>(null)]
  const map = useRef<ReturnType<typeof createCityMap> | null>(null)
  const story = ride === undefined

  useEffect(() => {
    // Phones without 3D support keep the picture.
    try {
      map.current = createCityMap(canvas.current!, FILES, vehicle, { shop: shopLabel.current!, home: homeLabel.current!, vehicle: vehicleLabel.current! }, story, () => void onReady())
    } catch {
      return
    }
    return () => {
      map.current?.dispose()
      map.current = null
    }
  }, [vehicle, story])
  useEffect(() => { if (ride !== undefined) map.current?.setRide(ride) }, [ride, vehicle, story])
  useEffect(() => map.current?.run(running), [running, vehicle, story])

  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <canvas ref={canvas} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }} />
      <div ref={shopLabel} style={pill}><svg {...icon}><path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 2-2 8 0 10v8" /></svg>{shop}</div>
      <div ref={homeLabel} style={pill}><svg {...icon}><path d="M3 11l9-8 9 8M6 9v11h12V9" /></svg>You</div>
      <div ref={vehicleLabel} style={{ ...pill, background: '#F26A0C', borderColor: 'rgba(255,255,255,0.55)' }} />
    </div>
  )
}
