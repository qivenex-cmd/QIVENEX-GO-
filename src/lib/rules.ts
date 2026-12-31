export type Rule = 'text' | 'optional' | 'email' | 'phone' | 'amount' | 'number' | 'password'

/** Each check returns the message to show, or null when the entry is fine. */
export const RULES: Record<Rule, (v: string) => string | null> = {
  text: (v) => (v.trim().length >= 3 ? null : 'Use at least 3 characters.'),
  optional: () => null,
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? null : 'Enter an email like name@example.com.'),
  phone: (v) => (/^(\+234|0)\d{10}$/.test(v.replace(/[\s-]/g, '')) ? null : 'Enter a number like 0800 000 0000.'),
  amount: (v) => (/^\d+$/.test(v) && Number(v) >= 100 && Number(v) <= 500000 ? null : 'Enter a whole amount from 100 to 500000.'),
  number: (v) => (/^\d+$/.test(v) && Number(v) <= 9999 ? null : 'Enter a whole number, such as 12.'),
  password: (v) => (v.length >= 6 ? null : 'Use at least 6 characters.'),
}
