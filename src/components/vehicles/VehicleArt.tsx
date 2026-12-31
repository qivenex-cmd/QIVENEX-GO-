import { Image } from 'expo-image'
import type { VehicleId } from '../../data/vehicles'

/* Still pictures of the same 3D models used on the vehicle page. Credits are in src/data/info.ts. */
export const ART = {
  bike: require('../../../assets/models/bike.webp'),
  keke: require('../../../assets/models/keke.webp'),
  car: require('../../../assets/models/car.webp'),
} as const

export function VehicleArt({ id, width }: { id: VehicleId; width: number }) {
  return <Image source={ART[id]} contentFit="contain" style={{ width, height: width * 0.72 }} accessible={false} />
}
