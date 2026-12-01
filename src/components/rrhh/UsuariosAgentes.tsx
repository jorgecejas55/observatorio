'use client'

import { useUsuariosAgentes } from './useUsuariosAgentes'
import FormAltaAgente from './FormAltaAgente'
import FilaUsuarioAgente from './FilaUsuarioAgente'
import AvisoPasswordGenerada from './AvisoPasswordGenerada'

export default function UsuariosAgentes() {
  const { usuarios, estado, error, ocupado, passwordGenerada, cargar, crear, aplicarAccion, cerrarPassword } =
    useUsuariosAgentes()

  return (
    <div className="space-y-5">
      {passwordGenerada && <AvisoPasswordGenerada {...passwordGenerada} onCerrar={cerrarPassword} />}

      <FormAltaAgente onCrear={crear} enviando={ocupado === 'alta'} />

      {error && estado !== 'error' && <p role="alert" className="text-sm text-red-600">{error}</p>}

      <section className="card p-4">
        <h2 className="font-semibold text-text-primary mb-3">Agentes ({estado === 'ok' ? usuarios.length : '…'})</h2>

        {estado === 'cargando' && <p className="text-sm text-text-secondary">Cargando usuarios…</p>}

        {estado === 'error' && (
          <div className="text-sm">
            <p className="text-red-600 mb-2">{error}</p>
            <button onClick={cargar} className="btn-outline">Reintentar</button>
          </div>
        )}

        {estado === 'ok' && usuarios.length === 0 && (
          <p className="text-sm text-text-secondary">Todavía no hay agentes dados de alta.</p>
        )}

        {estado === 'ok' && usuarios.length > 0 && (
          <ul className="divide-y">
            {usuarios.map((u) => (
              <FilaUsuarioAgente key={u.email} usuario={u} ocupado={ocupado === u.email} onAccion={aplicarAccion} />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
