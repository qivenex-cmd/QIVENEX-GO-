import { passwordKey, sha256, type Account } from '../lib/auth'

/* DEMO ACCOUNTS for sellers and riders. They only open sample data. */
const DEMO_PASSWORD = 'demo1234'
const demo = (email: string, role: Account['role'], name: string, more: Partial<Account> = {}): [string, Account] => [email, { ...more, role, name, key: passwordKey(email, DEMO_PASSWORD) }]
export const DEMO_ACCOUNTS: Record<string, Account> = Object.fromEntries([
  demo('customer@demo.test', 'customer', 'Ada', { hair: 'women' }),
  demo('customer2@demo.test', 'customer', 'Emeka', { hair: 'men' }),
  demo('restaurant@demo.test', 'kitchen', 'Demo owner'),
  demo('market@demo.test', 'shop', 'Demo seller'),
  demo('barber@demo.test', 'barber', 'Demo barber', { shop: 'sharp-line' }),
  demo('hairdresser@demo.test', 'barber', 'Demo hairdresser', { shop: 'bloom-hair' }),
  demo('rider@demo.test', 'rider', 'Demo Rider 1'),
])

/* One-way fingerprints. The details themselves are not in the code. */
const ADMIN_KEY = 'ff4722a9dc28851b9362f55da9c81c4f8f5b889e117b78afabbf498d55d4dae3'
const ADMIN_CODE = '9965e583a3d70cb0b2b6dc6a3b3cf268b0f181309fca2080a4de2eec090b5f36'
export const isAdminLogin = (email: string, password: string) => passwordKey(email, password) === ADMIN_KEY
/** The password is part of the check, so the short code cannot be guessed on its own. */
export const isAdminCode = (password: string, code: string) => sha256(`${password}\n${code}`) === ADMIN_CODE
