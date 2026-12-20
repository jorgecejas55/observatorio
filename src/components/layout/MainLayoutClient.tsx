'use client'

import Header from './Header'
import Sidebar from './Sidebar'
import { useMenuLateral } from './useMenuLateral'

export default function MainLayoutClient({ children }: { children: React.ReactNode }) {
  const { abierto, animado, alternar, cerrarEnMovil } = useMenuLateral()

  return (
    <div className="min-h-screen bg-gray-50 print:bg-white print:min-h-0">
      <Header sidebarOpen={abierto} onToggle={alternar} />

      {/* Backdrop mobile — clic fuera cierra el sidebar.
          print:hidden: al imprimir en vertical el "viewport" del papel (~794px)
          no alcanza el breakpoint lg y esta capa se imprimía sobre el contenido. */}
      {abierto && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden print:hidden"
          onClick={cerrarEnMovil}
        />
      )}

      <div className="flex min-w-0">
        <Sidebar open={abierto} animado={animado} onNavigate={cerrarEnMovil} />

        <main className={`flex-1 min-w-0 pt-16 min-h-screen print:pt-0 print:min-h-0 print:!ml-0 ${animado ? 'transition-all duration-300' : ''} ${abierto ? 'lg:ml-64' : 'lg:ml-0'}`}>
          <div className="p-6 max-w-7xl mx-auto print:p-0 print:max-w-none">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
