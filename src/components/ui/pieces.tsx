import Ionicons from '@expo/vector-icons/Ionicons'
import { router } from 'expo-router'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { restaurantById } from '../../data/restaurants'
import { mealById } from '../../data/menu'
import { isOpen, STAGE_LABEL, type Stage } from '../../lib/orders'
import { naira } from '../../lib/pricing'
import type { Order } from '../../state/app'
import { color } from '../../theme'
import { Tap, type IconName } from './controls'
import { Glass } from './Glass'
import { T } from './T'

/** Small building blocks shared by every portal. */

export function Heading({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={styles.between}>
      <T size="heading" weight="semi" accessibilityRole="header">{title}</T>
      {action && <Tap onPress={onAction} hitSlop={12}><T weight="medium" tint={color.orange}>{action}</T></Tap>}
    </View>
  )
}

export function Badge({ icon }: { icon: IconName }) {
  return <View style={styles.badge}><Ionicons name={icon} size={17} color={color.orange} /></View>
}

export interface LinkItem { icon: IconName; label: string; href: string; hint?: string }
export function LinkList({ items }: { items: LinkItem[] }) {
  return (
    <Glass radius={24} style={{ paddingHorizontal: 16 }}>
      {items.map((r, i) => (
        <Tap key={r.label} accessibilityLabel={r.label} style={[styles.link, i > 0 && styles.ruled]} onPress={() => router.push(r.href)}>
          <Badge icon={r.icon} />
          <View style={{ flex: 1 }}>
            <T weight="medium">{r.label}</T>
            {r.hint && <T size="small" tint={color.soft}>{r.hint}</T>}
          </View>
          <Ionicons name="chevron-forward" size={18} color={color.soft} />
        </Tap>
      ))}
    </Glass>
  )
}

export function Facts({ rows }: { rows: [string, string][] }) {
  return (
    <Glass radius={22} style={{ paddingHorizontal: 18, paddingVertical: 8 }}>
      {rows.map(([label, value], i) => (
        <View key={label} style={[styles.fact, i > 0 && styles.ruled]}>
          <T tint={color.soft}>{label}</T>
          <T weight="medium" style={{ flexShrink: 1, textAlign: 'right' }}>{value}</T>
        </View>
      ))}
    </Glass>
  )
}

export function Stats({ items }: { items: { value: string; label: string; href?: string }[] }) {
  return (
    <View style={styles.stats}>
      {items.map((s) => {
        const body = (
          <Glass radius={22} style={styles.stat}>
            <T size="title" weight="bold" numberOfLines={1} adjustsFontSizeToFit>{s.value}</T>
            <T size="small" tint={color.soft}>{s.label}</T>
          </Glass>
        )
        return s.href ? (
          <Tap key={s.label} style={styles.cell} accessibilityLabel={`${s.label}, ${s.value}`} onPress={() => router.push(s.href!)}>{body}</Tap>
        ) : (
          <View key={s.label} style={styles.cell}>{body}</View>
        )
      })}
    </View>
  )
}

export function StageTag({ stage }: { stage: Stage }) {
  const tone = stage === 'cancelled' ? '#6A3430' : stage === 'received' ? '#24573A' : '#8A4A12'
  return <View style={[styles.tag, { backgroundColor: tone }]}><T size="small" weight="semi" style={{ fontSize: 12, lineHeight: 16 }}>{STAGE_LABEL[stage]}</T></View>
}

export const itemsText = (o: Order) => o.lines.map((l) => `${l.quantity} x ${mealById(l.mealId)?.name}`).join(', ')

export function OrderCard({ order, href, children, amount, showCustomer }: { showCustomer?: boolean; order: Order; href?: string; children?: ReactNode; amount?: number }) {
  return (
    <Glass radius={24}>
      <Tap disabled={!href} style={[styles.order, !href && { opacity: 1 }]} accessibilityLabel={`Order ${order.ref}, ${STAGE_LABEL[order.stage]}`} onPress={() => href && router.push(href)}>
        <View style={styles.between}>
          <T weight="semi">{order.ref}</T>
          <StageTag stage={order.stage} />
        </View>
        <T tint={color.soft} numberOfLines={2}>{itemsText(order)}</T>
        <View style={styles.between}>
          <T size="small" tint={color.soft} numberOfLines={1} style={{ flex: 1 }}>{showCustomer ? order.customer : restaurantById(order.restaurantId)?.name}</T>
          <T weight="bold" tint={color.orange}>{naira(amount ?? order.bill.total)}</T>
        </View>
      </Tap>
      {children && <View style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 10 }}>{children}</View>}
    </Glass>
  )
}

export function Chips({ options, value, onChange }: { options: string[]; value: string | string[]; onChange: (v: string) => void }) {
  return (
    <View style={styles.chips}>
      {options.map((o) => {
        const on = Array.isArray(value) ? value.includes(o) : value === o
        return (
          <Tap key={o} accessibilityRole={Array.isArray(value) ? 'checkbox' : 'radio'} accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={o} onPress={() => onChange(o)}>
            <Glass radius={16} tone={on ? 'warm' : 'clear'} style={styles.chip}><T size="small" weight={on ? 'semi' : 'medium'}>{o}</T></Glass>
          </Tap>
        )
      })}
    </View>
  )
}

export const openCount = (orders: Order[]) => orders.filter((o) => isOpen(o.stage)).length

const styles = StyleSheet.create({
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  badge: { width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,154,46,0.16)' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 60, paddingVertical: 8 },
  ruled: { borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.09)' },
  fact: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, paddingVertical: 10 },
  stats: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  cell: { width: '48.3%' },
  stat: { padding: 16, gap: 2 },
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10 },
  order: { padding: 16, gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, paddingHorizontal: 16, justifyContent: 'center' },
})
