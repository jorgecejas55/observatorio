'use client'

import { useState } from 'react'
import * as XLSX from 'xlsx'
import Toast from '@/components/shared/Toast'
import { armarLibroVisitas, type DatosDescarga } from '@/lib/museos/descarga-visitas'

interface Props {
  datos: DatosDescarga
  /** Identificador del museo para el nombre del archivo, ej. "casa-caravati" */
  archivo: string
}

export default function BotonDescargarVisitas({ datos, archivo }: Props) {
  const [aviso, setAviso] = useState<{ message: string; type: 'success' | 'error' } | null>(null)
  const { ocasionales, institucionales } = datos
  const sinDatos = ocasionales.length + institucionales.length === 0

  function descargar() {
    try {
      const fecha = new Date().toISOString().split('T')[0]
      XLSX.writeFile(armarLibroVisitas(datos), `visitas-${archivo}-${fecha}.xlsx`)
      setAviso({
        message: `Descargadas ${ocasionales.length} visitas ocasionales y ${institucionales.length} institucionales`,
        type: 'success',
      })
    } catch (error) {
      console.error('[museos] Error al generar el Excel', error)
      setAviso({ message: 'No se pudo generar el Excel. Intentá nuevamente.', type: 'error' })
    }
  }

  return (
    <>
      <button
        onClick={descargar}
        disabled={sinDatos}
        className="btn-primary text-sm disabled:opacity-50"
        title={sinDatos ? 'No hay visitas en el período elegido' : 'Un solo Excel, con ocasionales e institucionales en hojas separadas'}
      >
        <i className="fa-solid fa-file-excel" aria-hidden="true" /> Descargar todas las visitas (Excel)
      </button>
      {aviso && <Toast message={aviso.message} type={aviso.type} onClose={() => setAviso(null)} />}
    </>
  )
}
