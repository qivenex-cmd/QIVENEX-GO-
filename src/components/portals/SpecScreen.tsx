import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import type { Block, Spec } from '../../data/spec'
import { RULES } from '../../lib/rules'
import { useApp, type App } from '../../state/app'
import { color } from '../../theme'
import { Field, goBack, Header, PrimaryButton, Tap, Toggle } from '../ui/controls'
import { Dialog } from '../ui/Dialog'
import { Glass } from '../ui/Glass'
import { Chips, Facts, LinkList } from '../ui/pieces'
import { Screen } from '../ui/Screen'
import { T } from '../ui/T'


/** Draws a form, settings or information screen from its description in src/data/specs. */
export function SpecScreen({ spec }: { spec: Spec }) {
  const app = useApp()
  const [draft, setDraft] = useState(app.values)
  const [errors, setErrors] = useState<Record<string, string | null>>({})
  const [problem, setProblem] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const { action } = spec
  const values = action ? draft : app.values
  const blocks = typeof spec.blocks === 'function' ? spec.blocks(app, values) : spec.blocks

  const set = (key: string, value: string | string[] | boolean) => {
    setProblem(null)
    setErrors((e) => ({ ...e, [key]: null }))
    if (action) setDraft((d) => ({ ...d, [key]: value }))
    else app.setValue(key, value)
  }
  const submit = () => {
    if (!action) return
    const next: typeof errors = {}
    for (const b of blocks) {
      if (b.t === 'field') next[b.key] = RULES[b.rule ?? 'text'](String(values[b.key] ?? ''))
      if ((b.t === 'pick' || b.t === 'stars') && b.required && !values[b.key]?.toString()) next[b.key] = 'Choose one to continue.'
    }
    setErrors(next)
    if (Object.values(next).some(Boolean)) return
    const failure = action.run?.(app, values)
    setProblem(failure ?? null)
    if (failure) return
    for (const b of blocks) {
      if (!('key' in b)) continue
      // Passwords and one-off messages are never kept.
      if (b.t === 'field' && (b.rule === 'password' || !b.keep)) setDraft((d) => ({ ...d, [b.key]: '' }))
      else if (values[b.key] !== undefined) app.setValue(b.key, values[b.key])
    }
    if (action.done) setDone(true)
    else leave(app)
  }
  const leave = (a: App) => {
    setDone(false)
    const to = typeof action?.next === 'function' ? action.next(a) : action?.next
    if (to) router.replace(to)
    else goBack()
  }

  return (
    <Screen
      overlay={(target) =>
        done && action?.done && (
          <Dialog title={action.done[0]} blur={target} onClose={() => leave(app)}>
            <T tint={color.soft} center>{action.done[1]}</T>
            <PrimaryButton label="Done" onPress={() => leave(app)} />
          </Dialog>
        )
      }
    >
      <Header title={spec.title} />
      <View style={{ gap: 16 }}>
        {blocks.map((b, i) => <BlockView key={'key' in b ? b.key : i} block={b} value={'key' in b ? values[b.key] : undefined} error={'key' in b ? errors[b.key] : null} set={set} />)}
        {problem && <T tint="#FF9A92" accessibilityLiveRegion="polite">{problem}</T>}
        {action && <PrimaryButton label={action.label} onPress={submit} />}
      </View>
    </Screen>
  )
}

function BlockView({ block: b, value, error, set }: { block: Block; value: unknown; error?: string | null; set: (key: string, value: string | string[] | boolean) => void }) {
  switch (b.t) {
    case 'text':
      return <T tint={color.soft}>{b.body}</T>
    case 'facts':
      return <Facts rows={b.rows} />
    case 'links':
      return <LinkList items={b.items} />
    case 'qa':
      return <View style={{ gap: 10 }}>{b.items.map(([q, a]) => <Question key={q} q={q} a={a} />)}</View>
    case 'field':
      return (
        <Field
          label={b.label}
          icon={b.icon ?? 'create-outline'}
          value={String(value ?? '')}
          onChangeText={(v) => set(b.key, v)}
          error={error}
          placeholder={b.placeholder}
          secret={b.rule === 'password'}
          keyboardType={b.rule === 'email' ? 'email-address' : b.rule === 'phone' ? 'phone-pad' : b.rule === 'amount' ? 'number-pad' : 'default'}
          autoCapitalize={b.rule === 'email' || b.rule === 'password' ? 'none' : 'sentences'}
          autoComplete="off"
          maxLength={160}
        />
      )
    case 'toggle':
      return (
        <Glass radius={20} style={styles.toggle}>
          <View style={{ flex: 1 }}>
            <T weight="medium">{b.label}</T>
            {b.hint && <T size="small" tint={color.soft}>{b.hint}</T>}
          </View>
          <Toggle label={b.label} on={value === true} onChange={(on) => set(b.key, on)} />
        </Glass>
      )
    case 'pick': {
      const current = b.multi ? (Array.isArray(value) ? value : []) : String(value ?? '')
      return (
        <View style={{ gap: 8 }}>
          {b.label && <T weight="medium">{b.label}</T>}
          <Chips options={b.options} value={current} onChange={(o) => set(b.key, Array.isArray(current) ? (current.includes(o) ? current.filter((x) => x !== o) : [...current, o]) : o)} />
          {error && <T size="small" tint="#FF9A92">{error}</T>}
        </View>
      )
    }
    case 'stars': {
      const n = Number(value ?? 0)
      return (
        <View style={{ gap: 8, alignItems: 'center' }}>
          <T weight="medium">{b.label}</T>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Tap key={s} hitSlop={4} accessibilityLabel={`${s} ${s === 1 ? 'star' : 'stars'}, ${b.label}`} onPress={() => set(b.key, String(s))}>
                <Ionicons name={s <= n ? 'star' : 'star-outline'} size={38} color="#FFC048" />
              </Tap>
            ))}
          </View>
          {error && <T size="small" tint="#FF9A92">{error}</T>}
        </View>
      )
    }
  }
}

function Question({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Glass radius={20}>
      <Tap style={styles.question} accessibilityState={{ expanded: open }} aria-expanded={open} onPress={() => setOpen(!open)}>
        <T weight="semi" style={{ flex: 1 }}>{q}</T>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={color.soft} />
      </Tap>
      {open && <T tint={color.soft} style={{ paddingHorizontal: 16, paddingBottom: 16 }}>{a}</T>}
    </Glass>
  )
}

const styles = StyleSheet.create({
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 },
  question: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, minHeight: 56 },
})
