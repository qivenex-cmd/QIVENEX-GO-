import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { BusinessPortal, RecordKind } from '../../data/records/kind'
import { recordErrors, recordTotal, type Rec } from '../../lib/records'
import { naira } from '../../lib/pricing'
import { useApp } from '../../state/app'
import { color } from '../../theme'
import { Empty, Field, GlassButton, goBack, Header, IconButton, PrimaryButton, Tap } from '../ui/controls'
import { Dialog } from '../ui/Dialog'
import { Glass } from '../ui/Glass'
import { Missing } from '../ui/Missing'
import { Badge, Chips, Facts, Stats } from '../ui/pieces'
import { DemoTag } from './PortalHome'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'

/** The screens behind every business book: the list, one entry, and the form. */import { useBooks } from './useBooks'

interface Props { portal: BusinessPortal; id: string }
const capital = (s: string) => s[0].toUpperCase() + s.slice(1)
const shown = (kind: RecordKind, r: Rec): [string, string][] => kind.fields.slice(1).map((f) => [f.label, f.rule === 'amount' ? naira(Number(r.data[f.key])) : r.data[f.key] || 'None'])

function StateTag({ kind, state }: { kind: RecordKind; state: string }) {
  return <View style={[styles.tag, state === kind.alert && styles.alert]}><T size="small" weight="semi" style={{ fontSize: 12, lineHeight: 16 }}>{state}</T></View>
}

export function RecordList({ portal, id }: Props) {
  const { books, file } = useBooks(portal)
  const kind = books[id]
  const list = useApp().records[`${file}/${id}`] ?? []
  const [view, setView] = useState('All')
  const rows = view === 'All' ? list : list.filter((r) => r.status === view)
  const total = recordTotal(kind.fields, rows)
  const add = () => router.push(`/${portal}/${id}/new`)
  const urgent = kind.alert ? list.filter((r) => r.status === kind.alert).length : 0
  return (
    <Screen>
      <Header title={kind.title} right={<IconButton icon="add" label={`Add ${kind.one}`} tint={color.orange} onPress={add} />} />
      <View style={{ gap: 14, flex: 1 }}>
        <View style={{ alignItems: 'center', gap: 10 }}><DemoTag /><T tint={color.soft} center>{kind.about}</T></View>
        <Stats items={[total === null ? { value: String(rows.length), label: rows.length === 1 ? 'Entry' : 'Entries' } : { value: naira(total), label: 'Total' }, kind.alert ? { value: String(urgent), label: kind.alert } : { value: String(list.filter((r) => r.status === kind.states[0]).length), label: kind.states[0] }]} />
        <Chips options={['All', ...kind.states]} value={view} onChange={setView} />
        {rows.map((r) => (
          <Tap key={r.id} accessibilityLabel={`${r.data[kind.fields[0].key]}, ${r.status}`} onPress={() => router.push(`/${portal}/${id}/${r.id}`)}>
            <Glass radius={22} style={styles.row}>
              <Badge icon={kind.icon} />
              <View style={{ flex: 1, gap: 4 }}>
                <T weight="semi">{r.data[kind.fields[0].key]}</T>
                <T size="small" tint={color.soft} numberOfLines={2}>{shown(kind, r).map(([, v]) => v).filter((v) => v !== 'None').join(', ')}</T>
              </View>
              <StateTag kind={kind} state={r.status} />
            </Glass>
          </Tap>
        ))}
        {rows.length === 0 && <Empty icon={kind.icon} title={view === 'All' ? 'Nothing here yet' : `None marked “${view}”`} body={view === 'All' ? `Add your first ${kind.one}.` : 'Choose another group above.'} action={view === 'All' ? `Add ${kind.one}` : 'Show all'} onAction={view === 'All' ? add : () => setView('All')} />}
      </View>
    </Screen>
  )
}

export function RecordEntry({ portal, id, entry }: Props & { entry: string }) {
  const { books, file } = useBooks(portal)
  const kind = books[id]
  const key = `${file}/${id}`
  const { records, saveRecord, removeRecord } = useApp()
  const [editing, setEditing] = useState(false)
  const [asking, setAsking] = useState(false)
  const r = records[key]?.find((x) => x.id === entry)
  if (!r) return <Missing what={capital(kind.one)} />
  if (editing) return <RecordForm portal={portal} id={id} old={r} onClose={() => setEditing(false)} />
  const name = r.data[kind.fields[0].key]
  return (
    <Screen overlay={(target) => asking && (
      <Dialog title={`Delete ${name}?`} blur={target} onClose={() => setAsking(false)}>
        <T tint={color.soft} center>This cannot be undone.</T>
        <PrimaryButton label="Delete" onPress={() => { goBack(); removeRecord(key, r.id) }} />
        <GlassButton label="Keep it" onPress={() => setAsking(false)} />
      </Dialog>
    )}>
      <Header title={capital(kind.one)} />
      <View style={{ gap: 16 }}>
        <View style={{ alignItems: 'flex-start', gap: 10 }}><DemoTag /><T size="hero" weight="bold" accessibilityRole="header">{name}</T></View>
        <Facts rows={[['Now', r.status], ...shown(kind, r)]} />
        <T weight="medium">Change to</T>
        <Chips options={kind.states} value={r.status} onChange={(status) => saveRecord(key, { ...r, status })} />
        <PrimaryButton label="Edit details" onPress={() => setEditing(true)} style={{ marginTop: 6 }} />
        <GlassButton label="Delete" onPress={() => setAsking(true)} />
      </View>
    </Screen>
  )
}

export function RecordForm({ portal, id, old, onClose }: Props & { old?: Rec; onClose?: () => void }) {
  const { books, file } = useBooks(portal)
  const kind = books[id]
  const { saveRecord } = useApp()
  const [data, setData] = useState<Record<string, string>>(old?.data ?? {})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const set = (field: string, value: string) => {
    setData((d) => ({ ...d, [field]: value }))
    setErrors(({ [field]: _, ...rest }) => rest)
  }
  const save = () => {
    const problems = recordErrors(kind.fields, data)
    setErrors(problems)
    if (Object.keys(problems).length) return
    const saved = saveRecord(`${file}/${id}`, { id: old?.id, status: old?.status ?? kind.states[0], data })
    if (onClose) onClose()
    else router.replace(`/${portal}/${id}/${saved}`)
  }
  return (
    <Screen>
      <Header title={old ? `Edit ${kind.one}` : `Add ${kind.one}`} />
      <View style={{ gap: 16 }}>
        {kind.fields.map((f) => f.options ? (
          <View key={f.key} style={{ gap: 8 }}>
            <T weight="medium">{f.label}</T>
            <Chips options={f.options} value={data[f.key] ?? ''} onChange={(v) => set(f.key, v)} />
            {errors[f.key] && <T size="small" tint="#FF9A92" accessibilityLiveRegion="polite">{errors[f.key]}</T>}
          </View>
        ) : (
          <Field key={f.key} label={f.label} icon={f.rule === 'amount' ? 'cash-outline' : 'create-outline'} value={data[f.key] ?? ''} onChangeText={(v) => set(f.key, v)} error={errors[f.key]} keyboardType={f.rule === 'amount' || f.rule === 'number' ? 'number-pad' : 'default'} autoComplete="off" maxLength={160} />
        ))}
        <PrimaryButton label={old ? 'Save changes' : `Add ${kind.one}`} onPress={save} />
        {onClose && <GlassButton label="Cancel" onPress={onClose} />}
      </View>
    </Screen>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, maxWidth: 120, backgroundColor: 'rgba(255,255,255,0.14)' },
  alert: { backgroundColor: '#8A2F1D' },
})
