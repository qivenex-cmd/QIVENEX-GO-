import type { IconName } from '../components/ui/controls'
import type { LinkItem } from '../components/ui/pieces'
import type { App } from '../state/app'

type Values = App['values']
export type Block =
  | { t: 'text'; body: string }
  | { t: 'facts'; rows: [string, string][] }
  | { t: 'links'; items: LinkItem[] }
  | { t: 'qa'; items: [string, string][] }
  | { t: 'toggle'; key: string; label: string; hint?: string }
  | { t: 'pick'; key: string; label?: string; options: string[]; multi?: boolean; required?: boolean }
  | { t: 'stars'; key: string; label: string; required?: boolean }
  /** `keep` remembers the text for next time. */
  | { t: 'field'; key: string; label: string; icon?: IconName; rule?: 'text' | 'optional' | 'email' | 'phone' | 'amount' | 'password'; placeholder?: string; keep?: boolean }

export interface Spec {
  title: string
  blocks: Block[] | ((app: App, values: Values) => Block[])
  /** Without an action, choices save as soon as they are tapped. */
  action?: {
    label: string
    /** Return a message to stop and show it. */
    run?: (app: App, values: Values) => string | void
    done?: [title: string, body: string]
    next?: string | ((app: App) => string)
  }
}
export type Specs = Record<string, Spec>
