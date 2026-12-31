import { useLocalSearchParams } from 'expo-router'
import { BOOKS } from '../../data/records'
import type { BusinessPortal } from '../../data/records/kind'
import type { Specs } from '../../data/spec'
import { Missing } from '../ui/Missing'
import { RecordEntry, RecordForm, RecordList } from './Records'
import { SpecScreen } from './SpecScreen'

/** Any portal address with no file of its own: a form, or one of the business's books. */
export function PortalPage({ portal, specs }: { portal: BusinessPortal; specs: Specs }) {
  const { screen } = useLocalSearchParams<{ screen: string }>()
  if (Object.hasOwn(specs, screen)) return <SpecScreen key={screen} spec={specs[screen]} />
  if (Object.hasOwn(BOOKS[portal], screen)) return <RecordList key={screen} portal={portal} id={screen} />
  return <Missing what="Screen" />
}

export function PortalEntry({ portal }: { portal: BusinessPortal }) {
  const { screen, id } = useLocalSearchParams<{ screen: string; id: string }>()
  if (!Object.hasOwn(BOOKS[portal], screen)) return <Missing what="Screen" />
  return id === 'new' ? <RecordForm portal={portal} id={screen} /> : <RecordEntry key={id} portal={portal} id={screen} entry={id} />
}
