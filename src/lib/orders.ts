/** One order passes through four portals. These rules decide who may move it, and when. */
export type Stage = 'placed' | 'preparing' | 'ready' | 'onway' | 'arrived' | 'received' | 'cancelled'
export type Role = 'customer' | 'kitchen' | 'shop' | 'barber' | 'rider' | 'admin'

export const STAGE_LABEL: Record<Stage, string> = {
  placed: 'Order placed',
  preparing: 'Being prepared',
  ready: 'Ready for pickup',
  onway: 'On the way',
  arrived: 'Rider has arrived',
  received: 'Delivered',
  cancelled: 'Cancelled',
}

const FLOW: Stage[] = ['placed', 'preparing', 'ready', 'onway', 'arrived', 'received']

const MOVES: Partial<Record<Stage, { role: Role; label: string }>> = {
  placed: { role: 'kitchen', label: 'Accept order' },
  preparing: { role: 'kitchen', label: 'Mark ready' },
  ready: { role: 'rider', label: 'Confirm pickup' },
  onway: { role: 'rider', label: 'I have arrived' },
  arrived: { role: 'rider', label: 'Complete delivery' },
}

export const isOpen = (stage: Stage) => stage !== 'received' && stage !== 'cancelled'
export const nextStage = (stage: Stage): Stage | null => (isOpen(stage) ? FLOW[FLOW.indexOf(stage) + 1] : null)
/** Food cannot leave the kitchen without a rider. */
export const canAdvance = (stage: Stage, rider: string | null) => isOpen(stage) && (stage !== 'ready' || rider !== null)
/** A supermarket packs orders the way a kitchen cooks them. */
export const moveFor = (role: Role, stage: Stage) => (MOVES[stage]?.role === (role === 'shop' ? 'kitchen' : role) ? MOVES[stage]!.label : null)
/** Customers may cancel until the kitchen accepts. */
export const canCancel = (stage: Stage) => stage === 'placed'

/** The four icons on the tracking screen: kitchen, packed, on the way, delivered. */
export function trackStep(stage: Stage): number {
  return { placed: 0, preparing: 0, ready: 1, onway: 2, arrived: 2, received: 3, cancelled: 0 }[stage]
}

/** Minutes left. `ride` runs from 0 (at the kitchen) to 1 (at the door). */
export function minutesLeft(stage: Stage, ride: number, rideMinutes: number): number {
  if (stage === 'onway') return Math.max(1, Math.ceil(rideMinutes * (1 - ride)))
  const kitchen = { placed: 15, preparing: 10, ready: 3 }[stage as 'placed' | 'preparing' | 'ready']
  return kitchen === undefined ? 0 : kitchen + rideMinutes
}
