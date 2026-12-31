import Ionicons from '@expo/vector-icons/Ionicons'
import * as Linking from 'expo-linking'
import { router } from 'expo-router'
import * as WebBrowser from 'expo-web-browser'
import { useEffect, useRef, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { Empty, GlassButton, Header, PrimaryButton } from '../components/ui/controls'
import { Glass } from '../components/ui/Glass'
import { Facts } from '../components/ui/pieces'
import { Screen } from '../components/ui/Screen'
import { T } from '../components/ui/T'
import { checkPayment, PaymentError, PAYSTACK_ON, startPayment, type PaymentRequest, type PaymentStatus } from '../lib/payments'
import { naira } from '../lib/pricing'
import { useApp } from '../state/app'
import { color } from '../theme'

type Phase = 'busy' | 'unfinished' | 'failed' | 'unknown' | 'problem'
const TEXT: Record<Exclude<Phase, 'problem'>, { title: string; body: string }> = {
  busy: { title: 'Talking to Paystack', body: 'Keep this page open.' },
  unfinished: { title: 'Payment not finished', body: 'If you already paid, tap Check again. A bank transfer can take a few minutes.' },
  failed: { title: 'Payment did not go through', body: 'You were not charged, and your cart is safe.' },
  unknown: { title: 'We could not confirm your payment', body: 'Do not pay again yet. Check your internet, then tap Check again.' },
}
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))

export default function Pay() {
  const app = useApp()
  const latest = useRef(app)
  useEffect(() => { latest.current = app })
  const { cart, vehicle, promo, tip, bill, unpaid } = app
  const [phase, setPhase] = useState<Phase>('busy')
  const [problem, setProblem] = useState('')
  const live = useRef(true)
  const request: PaymentRequest = {
    lines: cart.map(({ mealId, seller, size, extras, quantity }) => ({ mealId, seller, size, extras, quantity })),
    vehicle, promo, tip, expectedTotal: bill.total,
  }
  const basket = JSON.stringify(request)
  // Decided once: a paid cart empties just before the next page opens.
  const [usable] = useState(PAYSTACK_ON && !!app.address && (cart.length > 0 || !!unpaid))

  const show = (next: Phase) => { if (live.current) setPhase(next) }
  const explain = (e: unknown) => {
    if (live.current) setProblem(e instanceof PaymentError ? e.message : 'Something went wrong. Nothing was charged.')
    show('problem')
  }
  /** Only the server's answer places an order. Coming back from the browser proves nothing. */
  const finish = (status: PaymentStatus, reference: string, sameBasket: boolean) => {
    if (status === 'paid') {
      latest.current.setUnpaid(null)
      const ref = sameBasket && latest.current.placeOrder('paystack', reference)
      if (ref) router.replace(`/order-placed/${ref}`)
      else explain(new PaymentError(`An earlier payment went through, but your cart has changed since. Keep this reference and contact support: ${reference}`))
      return
    }
    if (status === 'review') explain(new PaymentError(`Paystack took a different amount from your order. Do not pay again. Contact support with this reference: ${reference}`))
    else show(status === 'failed' ? 'failed' : 'unfinished')
  }
  const check = async (tries: number) => {
    const payment = latest.current.unpaid
    if (!payment) return
    show('busy')
    try {
      let status = await checkPayment(payment.reference)
      for (let n = 1; status === 'pending' && n < tries && live.current; n++) {
        await wait(2000)
        status = await checkPayment(payment.reference)
      }
      if (live.current) finish(status, payment.reference, payment.basket === basket)
    } catch {
      show('unknown')
    }
  }
  const open = async (url: string) => {
    show('busy')
    try {
      await WebBrowser.openAuthSessionAsync(url, Linking.createURL('/pay'))
    } catch {
      return show('unfinished')
    }
    await check(4)
  }
  const start = async () => {
    show('busy')
    try {
      const { reference, url } = await startPayment({ ...request, email: String(app.values.receiptEmail ?? '').trim(), returnUrl: Linking.createURL('/pay') })
      const payment = { reference, url, basket }
      latest.current.setUnpaid(payment)
      latest.current = { ...latest.current, unpaid: payment }
      if (live.current) await open(url)
    } catch (e) {
      explain(e)
    }
  }
  /** Carries on with the same Paystack page while the cart is unchanged, so one order is never paid for twice. */
  const resume = () => (unpaid?.basket === basket ? open(unpaid.url) : start())

  const began = useRef(false)
  useEffect(() => {
    live.current = true
    if (usable && !began.current) {
      began.current = true
      // An earlier attempt may have gone through, so ask before charging again.
      if (unpaid) void check(1)
      else void start()
    }
    return () => { live.current = false }
    // Runs once, when the page opens.
  }, [])

  if (!usable) {
    return (
      <Screen>
        <Header title="Payment" />
        <Empty icon="card-outline" title={PAYSTACK_ON ? 'Nothing to pay for' : 'Paystack is not connected yet'} body={PAYSTACK_ON ? 'Add something to your cart first.' : 'Checkout is using sample payments for now.'} action="Back to cart" onAction={() => router.replace('/cart')} />
      </Screen>
    )
  }
  const text = phase === 'problem' ? { title: 'Payment stopped', body: problem } : TEXT[phase]
  const resumable = !!unpaid && unpaid.basket === basket
  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: 'center', gap: 18 }}>
        <Glass tone="warm" radius={52} style={{ width: 104, height: 104, alignSelf: 'center', alignItems: 'center', justifyContent: 'center' }}>
          {phase === 'busy' ? <ActivityIndicator size="large" color="#fff" /> : <Ionicons name={phase === 'unfinished' ? 'time-outline' : 'alert'} size={50} color="#fff" />}
        </Glass>
        <View style={{ gap: 10 }} accessibilityLiveRegion="polite">
          <T size="title" weight="bold" center accessibilityRole="header">{text.title}</T>
          <T tint={color.soft} center>{text.body}</T>
        </View>
        <Facts rows={[['Total', naira(bill.total)], ...(unpaid ? [['Reference', unpaid.reference] as [string, string]] : [])]} />
        {phase !== 'busy' && (
          <View style={{ gap: 12 }}>
            {phase === 'unfinished' && cart.length > 0 && <PrimaryButton label={resumable ? 'Continue payment' : 'Pay for this cart'} onPress={resume} />}
            {phase === 'failed' && cart.length > 0 && <PrimaryButton label="Try again" onPress={start} />}
            {phase === 'problem' && !unpaid && cart.length > 0 && <PrimaryButton label="Try again" onPress={start} />}
            {phase === 'unknown' ? <PrimaryButton label="Check again" onPress={() => check(1)} /> : phase === 'unfinished' && <GlassButton label="Check again" onPress={() => check(1)} />}
            <GlassButton label="Back to checkout" onPress={() => router.replace('/checkout')} />
          </View>
        )}
        <T size="small" tint={color.soft} center>Paystack test mode. No real money moves.</T>
      </View>
    </Screen>
  )
}
