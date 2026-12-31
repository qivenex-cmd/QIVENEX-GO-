/**
 * Copies the app's sample prices to the payment server, so both always agree.
 * `npm run payments:sync` writes them. `--check` only reports a difference.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { registerHooks } from 'node:module'

// The app's data files load pictures and leave ".ts" off imports. Node needs help with both.
globalThis.require = () => 0
registerHooks({
  resolve(name, context, next) {
    return next(name.startsWith('.') && !/\.\w+$/.test(name) ? `${name}.ts` : name, context)
  },
})
const { MEALS, sizesFor, extrasFor } = await import('../src/data/menu.ts')
const { PRODUCTS } = await import('../src/data/products.ts')
const { SELLERS } = await import('../src/data/restaurants.ts')
const { VEHICLES } = await import('../src/data/vehicles.ts')
const { DELIVERY_FEE } = await import('../src/lib/pricing.ts')

const options = (list) => list.map(({ id, name, price }) => ({ id, name, price }))
const catalogue = {
  deliveryFee: DELIVERY_FEE,
  vehicles: Object.fromEntries(VEHICLES.map((v) => [v.id, v.extra])),
  sellers: Object.fromEntries(SELLERS.map((s) => [s.id, s.menu])),
  items: Object.fromEntries([...MEALS, ...PRODUCTS].map((m) => [m.id, { price: m.price, sizes: options(sizesFor(m)), extras: options(extrasFor(m)) }])),
}
const note = '// Copied from the app by `npm run payments:sync`. Do not edit here.\n'
const root = new URL('../', import.meta.url)
const files = {
  'supabase/functions/_shared/pricing.ts': note + readFileSync(new URL('src/lib/pricing.ts', root), 'utf8').replaceAll('\r\n', '\n'),
  'supabase/functions/_shared/catalogue.ts': `${note}interface Option { id: string; name: string; price: number }
interface Catalogue {
  deliveryFee: number
  vehicles: Record<string, number>
  sellers: Record<string, string[]>
  items: Record<string, { price: number; sizes: Option[]; extras: Option[] }>
}

export const CATALOGUE: Catalogue = ${JSON.stringify(catalogue, null, 2)}
`,
}
let stale = false
for (const [path, text] of Object.entries(files)) {
  const file = new URL(path, root)
  if (!process.argv.includes('--check')) writeFileSync(file, text)
  else {
    let now = ''
    try { now = readFileSync(file, 'utf8').replaceAll('\r\n', '\n') } catch { /* Not written yet. */ }
    if (now !== text) {
      stale = true
      console.error(`${path} is out of date. Run npm run payments:sync, then deploy again.`)
    }
  }
}
if (stale) process.exitCode = 1
