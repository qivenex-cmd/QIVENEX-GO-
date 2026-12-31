import type { HairView } from './hair'
import type { Role } from './orders'

/* Sign-in rules for the demo. They run on the phone, so they show the flow but cannot truly protect data.
   A live system must check passwords, codes and attempt limits on a server. */

const K = Array.from({ length: 311 }, (_, n) => n + 2).filter((n) => { for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true }).slice(0, 64)
const frac = (x: number) => ((x - Math.floor(x)) * 2 ** 32) | 0

/** SHA-256, so no readable admin details ship inside the app. */
export function sha256(text: string): string {
  const bytes = [...new TextEncoder().encode(text)]
  const bits = bytes.length * 8
  bytes.push(0x80)
  while (bytes.length % 64 !== 56) bytes.push(0)
  for (let i = 7; i >= 0; i--) bytes.push(Math.floor(bits / 2 ** (8 * i)) & 255)
  const h = K.slice(0, 8).map((p) => frac(Math.sqrt(p)))
  const k = K.map((p) => frac(Math.cbrt(p)))
  const r = (x: number, n: number) => (x >>> n) | (x << (32 - n))
  for (let at = 0; at < bytes.length; at += 64) {
    const w = Array.from({ length: 16 }, (_, i) => (bytes[at + i * 4] << 24) | (bytes[at + i * 4 + 1] << 16) | (bytes[at + i * 4 + 2] << 8) | bytes[at + i * 4 + 3])
    for (let i = 16; i < 64; i++) {
      const s0 = r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, z] = h
    for (let i = 0; i < 64; i++) {
      const t1 = (z + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + ((e & f) ^ (~e & g)) + k[i] + w[i]) | 0
      const t2 = ((r(a, 2) ^ r(a, 13) ^ r(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      ;[a, b, c, d, e, f, g, z] = [(t1 + t2) | 0, a, b, c, (d + t1) | 0, e, f, g]
    }
    ;[a, b, c, d, e, f, g, z].forEach((v, i) => { h[i] = (h[i] + v) | 0 })
  }
  return h.map((v) => (v >>> 0).toString(16).padStart(8, '0')).join('')
}

export const cleanEmail = (email: string) => email.trim().toLowerCase()
export const passwordKey = (email: string, password: string) => sha256(`${cleanEmail(email)}\n${password}`)

export interface Account { role: Exclude<Role, 'admin'>; name: string; key: string; /** Customers: which hair services to show. */ hair?: HairView; /** Barbers and hairdressers: whose bookings they see. */ shop?: string }
export const strongPassword = (p: string) => p.length >= 8 && /[a-z]/i.test(p) && /\d/.test(p)

/** Wrong tries are counted across every account, so guessing many emails does not help. */
export interface Guard { fails: number; until: number }
export const OPEN: Guard = { fails: 0, until: 0 }
export const TRIES = 5
export function failed(g: Guard, now: number): Guard {
  const fails = g.fails + 1
  // The first lock lasts one minute. Each further block of five doubles it, up to an hour.
  return fails % TRIES ? { ...g, fails } : { fails, until: now + Math.min(3600, 60 * 2 ** (fails / TRIES - 1)) * 1000 }
}
export const secondsLocked = (g: Guard, now: number) => Math.max(0, Math.ceil((g.until - now) / 1000))
