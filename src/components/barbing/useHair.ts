import { BARBERS, SERVICES, SHOPS, shopById } from '../../data/barbing'
import { HAIR_WORDS, shows } from '../../lib/hair'
import { useApp } from '../../state/app'

/** Words, styles, shops and stylists for what this customer asked to see. */
export function useHair() {
  const view = useApp().hair ?? 'both'
  const shops = SHOPS.filter((s) => shows(view, s.for))
  return { view, words: HAIR_WORDS[view], shops, styles: SERVICES.filter((s) => shows(view, s.for)), stylists: BARBERS.filter((b) => shops.some((s) => s.id === b.shopId)) }
}
/** A shop keeps its own words, whoever is looking at it. */
export const wordsAt = (shopId: string) => HAIR_WORDS[shopById(shopId)?.for ?? 'both']
