import { CATEGORIAS_POR_TIPO, etiquetaTipo, TIPOS_ALOJAMIENTO, type ValoresAlojamiento } from '@/lib/municipios/alojamientos'
import CampoTexto from '../admin/CampoTexto'
import CampoSelect from './CampoSelect'

export interface PropsCampos {
  valores: ValoresAlojamiento
  errores: Record<string, string>
  onCambio: (cambios: Partial<ValoresAlojamiento>) => void
}

const opcionesTipo = TIPOS_ALOJAMIENTO.map((t) => ({ valor: t, etiqueta: etiquetaTipo(t) }))

/** Datos obligatorios. */
export default function CamposPrincipales({ valores, errores, onCambio }: PropsCampos) {
  const categorias = CATEGORIAS_POR_TIPO[valores.tipo] ?? []

  function cambiarTipo(tipo: string) {
    // Con una sola categoría posible no hace falta preguntarla.
    const posibles = CATEGORIAS_POR_TIPO[tipo] ?? []
    onCambio({ tipo, categoria: posibles.length === 1 ? posibles[0] : '' })
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <CampoTexto
        id="nombre" etiqueta="Nombre" required value={valores.nombre} error={errores.nombre}
        onChange={(e) => onCambio({ nombre: e.target.value })}
      />
      <CampoTexto
        id="localidad" etiqueta="Localidad" required value={valores.localidad} error={errores.localidad}
        onChange={(e) => onCambio({ localidad: e.target.value })}
      />
      <CampoSelect
        id="tipo" etiqueta="Tipo" vacio="Elegí un tipo" valor={valores.tipo} opciones={opcionesTipo}
        error={errores.tipo} onCambio={cambiarTipo}
      />
      {categorias.length > 1 && (
        <CampoSelect
          id="categoria" etiqueta="Categoría" vacio="Elegí una categoría" valor={valores.categoria} error={errores.categoria}
          opciones={categorias.map((c) => ({ valor: c, etiqueta: c }))} onCambio={(categoria) => onCambio({ categoria })}
        />
      )}
      <CampoTexto
        id="capacidad_hab" etiqueta="Habitaciones o unidades" required inputMode="numeric" value={valores.capacidad_hab}
        ayuda="En cabañas, domos o campings: cantidad de cabañas, domos o parcelas." error={errores.capacidad_hab}
        onChange={(e) => onCambio({ capacidad_hab: e.target.value })}
      />
      <CampoTexto
        id="capacidad_plazas" etiqueta="Plazas" required inputMode="numeric" value={valores.capacidad_plazas}
        ayuda="Cantidad de personas que puede alojar en total." error={errores.capacidad_plazas}
        onChange={(e) => onCambio({ capacidad_plazas: e.target.value })}
      />
    </div>
  )
}
