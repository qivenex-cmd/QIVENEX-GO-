import { BOOKS } from '../../data/records'
import type { BusinessPortal } from '../../data/records/kind'
import { SALON_BOOKS } from '../../data/records/salon'
import { useApp } from '../../state/app'

/** A portal's books, and the name they are filed under. Salons and barbershops share a portal but not their books. */
export function useBooks(portal: BusinessPortal) {
  const { salon } = useApp()
  return portal === 'barber' && salon.for === 'women' ? { books: SALON_BOOKS, file: 'salon' } : { books: BOOKS[portal], file: portal }
}
