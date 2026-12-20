/** Email con acceso total, independiente del GAS (anti-lockout). Sin imports: lo usan auth.ts y los gates. */

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'jorgecejas55@gmail.com'

export function esEmailSuperadmin(email?: string | null): boolean {
  return !!email && email.toLowerCase().trim() === ADMIN_EMAIL.toLowerCase().trim()
}
