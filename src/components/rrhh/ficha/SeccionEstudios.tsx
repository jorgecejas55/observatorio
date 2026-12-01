'use client'

import { NIVELES_ESTUDIOS, requiereTitulo } from '@/lib/rrhh/ficha'
import type { FichaEntrada } from '@/lib/rrhh/ficha-schema'
import { CampoSelect, CampoTexto } from './Campo'
import type { CambiarCampo } from './useFormFicha'

interface Props {
  ficha: FichaEntrada
  errores: Record<string, string>
  onCampo: CambiarCampo
  /** Tabla de capacitaciones (se arma en FormFicha, que tiene el estado de las filas). */
  children: React.ReactNode
}

export default function SeccionEstudios({ ficha, errores, onCampo, children }: Props) {
  const props = (campo: keyof FichaEntrada) => ({
    id: `ficha-${campo}`, valor: ficha[campo], onCambio: (v: string) => onCampo(campo, v), error: errores[`ficha.${campo}`],
  })

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoSelect {...props('nivel_estudios')} label="Nivel de estudios alcanzado" obligatorio opciones={NIVELES_ESTUDIOS} />
        <CampoTexto
          {...props('titulo')} label="Título (nombre de la profesión)" maxLength={150}
          obligatorio={requiereTitulo(ficha.nivel_estudios)}
        />
      </div>
      <fieldset className="border-t pt-4">
        <legend className="font-semibold text-text-primary pr-2">Capacitaciones y cursos</legend>
        <div className="mt-2">{children}</div>
      </fieldset>
    </div>
  )
}
