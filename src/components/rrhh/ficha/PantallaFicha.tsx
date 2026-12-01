'use client'

import { useState } from 'react'
import { capacitacionesDesactualizadas } from '@/lib/rrhh/ficha'
import { TEXTO_DDJJ_ASISTIDA, TEXTO_DDJJ_PROPIA } from '@/lib/rrhh/ddjj'
import { nombreAgente } from '@/lib/rrhh/agentes'
import type { BootstrapFicha, ModalidadDdjj } from '@/lib/rrhh/tipos'
import type { Pestania } from './pestanias'
import EncabezadoFicha from './EncabezadoFicha'
import VistaFicha from './VistaFicha'
import FormFicha from './FormFicha'
import AvisoCapacitaciones from './AvisoCapacitaciones'
import AvisoCargaAsistida from './AvisoCargaAsistida'
import MisLicencias from './MisLicencias'

interface Props {
  inicial: BootstrapFicha
  /** Hoy en Argentina (`yyyy-MM-dd`), calculado en el servidor. */
  hoy: string
  /** 'propia' = "Mi ficha"; 'asistida' = el admin edita la ficha de un agente (§5.1). */
  modo: ModalidadDdjj
}

const API_PROPIA = '/api/rrhh/mi-ficha'

/**
 * Ficha del agente: si ya está guardada se muestra en solo lectura con botón
 * Editar; si nunca se guardó, arranca directo en el formulario.
 */
export default function PantallaFicha({ inicial, hoy, modo }: Props) {
  const [datos, setDatos] = useState(inicial)
  const { ficha } = datos
  const guardada = !!ficha.ddjj_fecha
  const asistida = modo === 'asistida'
  const [editando, setEditando] = useState<Pestania | null>(guardada ? null : 'personal')
  const [aviso, setAviso] = useState('')

  const mostrarAvisoCapacitaciones =
    !asistida && editando === null && capacitacionesDesactualizadas(ficha.fecha_revision_capacitaciones, guardada, hoy)
  const mostrarAvisoAsistida =
    !asistida && editando === null && ficha.ddjj_modalidad === 'asistida' && ficha.aviso_asistida_visto === 'FALSE'

  function editar(pestania: Pestania = 'personal') {
    setAviso('')
    setEditando(pestania)
    window.scrollTo({ top: 0 })
  }

  function alGuardar(guardadaNueva: BootstrapFicha) {
    setDatos(guardadaNueva)
    setEditando(null)
    setAviso(asistida ? 'Listo: la ficha quedó guardada como carga asistida.' : 'Listo: tu ficha quedó guardada.')
    window.scrollTo({ top: 0 })
  }

  const actualizarFicha = (cambios: Partial<BootstrapFicha['ficha']>) =>
    setDatos((d) => ({ ...d, ficha: { ...d.ficha, ...cambios } }))

  return (
    <div className="space-y-4">
      <EncabezadoFicha
        ficha={ficha} editando={editando !== null} onEditar={() => editar()}
        titulo={asistida ? `Ficha de ${nombreAgente(ficha)}` : 'Mi ficha'}
      />

      {asistida && editando !== null && (
        <p className="card p-3 text-sm text-primary border-l-4 border-l-primary">
          <i className="fa-solid fa-user-pen mr-2" aria-hidden />
          Estás editando la ficha de <strong>{nombreAgente(ficha)}</strong> en modo carga asistida.
        </p>
      )}

      {aviso && (
        <p role="status" className="card p-3 text-sm text-green-700 border-l-4 border-l-green-500">
          <i className="fa-solid fa-circle-check mr-2" aria-hidden />{aviso}
        </p>
      )}

      {mostrarAvisoAsistida && (
        <AvisoCargaAsistida admin={ficha.ddjj_usuario} fecha={ficha.ddjj_fecha} onVisto={() => actualizarFicha({ aviso_asistida_visto: 'TRUE' })} />
      )}

      {mostrarAvisoCapacitaciones && (
        <AvisoCapacitaciones
          onRevisar={() => editar('estudios')}
          onConfirmado={(fecha) => actualizarFicha({ fecha_revision_capacitaciones: fecha })}
        />
      )}

      {editando === null ? (
        <>
          <VistaFicha datos={datos} email={ficha.email} />
          <MisLicencias
            licencias={datos.licencias} articulos={datos.catalogos.articulos}
            titulo={asistida ? 'Licencias del agente' : 'Mis licencias'}
          />
        </>
      ) : (
        <FormFicha
          inicial={datos} email={ficha.email} pestaniaInicial={editando} onGuardado={alGuardar}
          apiUrl={asistida ? `/api/rrhh/admin/agentes/${ficha.id_agente}` : API_PROPIA}
          textoDdjj={asistida ? TEXTO_DDJJ_ASISTIDA : TEXTO_DDJJ_PROPIA}
          onCancelar={guardada ? () => setEditando(null) : undefined}
        />
      )}
    </div>
  )
}
