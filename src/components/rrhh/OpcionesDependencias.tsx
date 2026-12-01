import type { Dependencia } from '@/lib/rrhh/tipos'

// Sangría con espacios duros: el <select> nativo (cómodo en el celular) no admite otro formato.
const sangria = (nivel: number) => '   '.repeat(nivel)

/** <option> del árbol de dependencias con sangría por nivel. */
export default function OpcionesDependencias({ dependencias }: { dependencias: Dependencia[] }) {
  return (
    <>
      {dependencias.map((d) => (
        <option key={d.id} value={d.id}>{sangria(d.nivel) + d.nombre}</option>
      ))}
    </>
  )
}
