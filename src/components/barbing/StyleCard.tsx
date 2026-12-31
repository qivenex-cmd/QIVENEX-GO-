import type { Service } from '../../data/barbing'
import { naira } from '../../lib/pricing'
import { useApp } from '../../state/app'
import { PhotoCard } from '../ui/PhotoCard'

/** One hairstyle or cut, with its price. */
export function StyleCard({ service: s, ...size }: { service: Service; width?: number; height?: number }) {
  return <PhotoCard photo={s.photo} title={s.name} note={naira(useApp().servicePrice(s.id))} href={`/barbing/service/${s.id}`} {...size} />
}
