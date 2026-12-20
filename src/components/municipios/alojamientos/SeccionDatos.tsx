'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Toast from '@/components/shared/Toast'
import type { Alojamiento } from '@/lib/municipios/alojamientos'
import DatosAlojamiento from './DatosAlojamiento'
import FormAlojamiento from './FormAlojamiento'

interface Props {
  slug: string
  inicial: Alojamiento
  puedeEditar: boolean
}

/** Muestra lo guardado; el formulario se abre solo si la persona elige editar. */
export default function SeccionDatos({ slug, inicial, puedeEditar }: Props) {
  const router = useRouter()
  const [alojamiento, setAlojamiento] = useState(inicial)
  const [editando, setEditando] = useState(false)
  const [aviso, setAviso] = useState('')

  function alGuardar(guardado: Alojamiento) {
    setAlojamiento(guardado)
    setEditando(false)
    setAviso('Datos guardados')
    // El título de la página sale del servidor.
    router.refresh()
  }

  if (editando) {
    return (
      <FormAlojamiento
        slug={slug} alojamiento={alojamiento} onGuardado={alGuardar} onCancelar={() => setEditando(false)}
      />
    )
  }
  return (
    <>
      {aviso && <Toast message={aviso} onClose={() => setAviso('')} />}
      <DatosAlojamiento alojamiento={alojamiento} onEditar={puedeEditar ? () => setEditando(true) : undefined} />
    </>
  )
}
