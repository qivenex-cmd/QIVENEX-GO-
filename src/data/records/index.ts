import type { Rec } from '../../lib/records'
import { ADMIN_BOOKS } from './admin'
import { BARBER_BOOKS } from './barber'
import type { Books, BusinessPortal } from './kind'
import { KITCHEN_BOOKS } from './kitchen'
import { RIDER_BOOKS } from './rider'
import { SALON_BOOKS } from './salon'
import { SHOP_BOOKS } from './shop'

export const BOOKS: Record<BusinessPortal, Books> = { kitchen: KITCHEN_BOOKS, shop: SHOP_BOOKS, barber: BARBER_BOOKS, rider: RIDER_BOOKS, admin: ADMIN_BOOKS }
/** Every portal's sample entries, kept apart by portal and book. */
export const START_RECORDS: Record<string, Rec[]> = Object.fromEntries(
  Object.entries({ ...BOOKS, salon: SALON_BOOKS }).flatMap(([portal, books]) => Object.entries(books).map(([id, kind]) => [`${portal}/${id}`, kind.seed])),
)
