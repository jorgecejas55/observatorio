import { ROLES_MUNICIPALES, ROLES_MUNICIPALES_KEYS, type RolMunicipal } from '@/lib/municipios/tipos'

interface Props {
  id: string
  valor: RolMunicipal
  disabled?: boolean
  onCambio: (rol: RolMunicipal) => void
}

export default function SelectorRol({ id, valor, disabled, onCambio }: Props) {
  return (
    <select
      id={id} value={valor} disabled={disabled} className="input disabled:bg-gray-100"
      onChange={(e) => onCambio(e.target.value as RolMunicipal)}
    >
      {ROLES_MUNICIPALES_KEYS.map((rol) => <option key={rol} value={rol}>{ROLES_MUNICIPALES[rol]}</option>)}
    </select>
  )
}
