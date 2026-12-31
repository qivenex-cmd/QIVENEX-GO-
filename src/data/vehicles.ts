export type VehicleId = 'bike' | 'keke' | 'car'
export interface Vehicle {
  id: VehicleId
  name: string
  icon: 'motorbike' | 'rickshaw' | 'car-hatchback'
  extra: number
  minutes: number
  fits: string
  note: string
}

/* Sample options. Extra cost is added to the standard delivery fee. */
export const VEHICLES: Vehicle[] = [
  { id: 'bike', name: 'Bike', icon: 'motorbike', extra: 0, minutes: 10, fits: 'Up to 4 meals', note: 'Quickest through traffic' },
  { id: 'keke', name: 'Keke', icon: 'rickshaw', extra: 300, minutes: 14, fits: 'Up to 10 meals', note: 'Covered, so good in the rain' },
  { id: 'car', name: 'Car', icon: 'car-hatchback', extra: 800, minutes: 18, fits: 'Up to 25 meals', note: 'Best for parties and big orders' },
]
export const vehicleById = (id: VehicleId) => VEHICLES.find((v) => v.id === id)!
