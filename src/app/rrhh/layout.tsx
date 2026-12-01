import type { Metadata } from 'next'
import { auth } from '@/auth'
import BotonSalirRrhh from '@/components/rrhh/BotonSalirRrhh'

// Datos personales del personal: nunca indexar.
export const metadata: Metadata = {
  title: 'Personal — Secretaría de Turismo y Desarrollo Económico',
  robots: { index: false, follow: false },
}

/** Shell propio, sin la barra lateral del Observatorio: los agentes no usan el resto del sistema. */
export default async function RrhhLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  const email = session?.user?.email

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-primary text-white">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-widest opacity-80">Secretaría de Turismo y Desarrollo Económico</p>
            <p className="font-bold leading-tight">Personal</p>
          </div>
          {email && (
            <div className="flex items-center gap-3 min-w-0">
              <span className="hidden sm:block text-sm opacity-90 truncate">{email}</span>
              <BotonSalirRrhh />
            </div>
          )}
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}
