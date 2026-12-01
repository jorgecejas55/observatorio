'use client'

import { VINCULOS_REFERENTE } from '@/lib/rrhh/ficha'
import type { FichaEntrada } from '@/lib/rrhh/ficha-schema'
import { Campo, CampoFecha, CampoSelect, CampoTexto, claseInput } from './Campo'
import type { CambiarCampo } from './useFormFicha'

interface Props {
  ficha: FichaEntrada
  email: string
  errores: Record<string, string>
  onCampo: CambiarCampo
  igualDomicilio: boolean
  onIgualDomicilio: (igual: boolean) => void
}

const AYUDA_CELULAR = 'Código de área sin 0 y número sin 15. Ej.: 3834123456'

export default function SeccionPersonal({ ficha, email, errores, onCampo, igualDomicilio, onIgualDomicilio }: Props) {
  const e = (campo: keyof FichaEntrada) => errores[`ficha.${campo}`]
  const props = (campo: keyof FichaEntrada) => ({
    id: `ficha-${campo}`, valor: ficha[campo], onCambio: (v: string) => onCampo(campo, v), error: e(campo),
  })

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <CampoTexto {...props('apellido')} label="Apellido" obligatorio maxLength={80} />
        <CampoTexto {...props('nombres')} label="Nombres" obligatorio maxLength={80} />
        <CampoTexto {...props('dni')} label="DNI" obligatorio inputMode="numeric" ayuda="Sin puntos" maxLength={10} />
        <CampoTexto {...props('cuil')} label="CUIL" obligatorio inputMode="numeric" ayuda="11 dígitos, sin guiones" maxLength={13} />
        <CampoFecha {...props('fecha_nac')} label="Fecha de nacimiento" obligatorio />
        <CampoTexto {...props('celular')} label="Celular" obligatorio type="tel" inputMode="tel" ayuda={AYUDA_CELULAR} maxLength={20} />
      </div>

      <Campo id="ficha-email" label="E-mail" ayuda="Es tu usuario. Si cambió, avisale al administrador de RRHH.">
        <input id="ficha-email" value={email} readOnly className="input bg-gray-100 text-text-secondary" />
      </Campo>

      <CampoTexto {...props('domicilio_real')} label="Domicilio real (el que figura en el DNI)" obligatorio maxLength={200} />
      <label className="flex items-center gap-2 text-sm text-text-primary">
        <input type="checkbox" checked={igualDomicilio} onChange={(ev) => onIgualDomicilio(ev.target.checked)} className="h-4 w-4" />
        Vivo en el mismo domicilio del DNI
      </label>
      <Campo id="ficha-domicilio_actual" label="Domicilio actual (donde vivís)" obligatorio error={e('domicilio_actual')}>
        <input
          id="ficha-domicilio_actual" value={ficha.domicilio_actual} disabled={igualDomicilio} maxLength={200}
          onChange={(ev) => onCampo('domicilio_actual', ev.target.value)}
          className={`${claseInput(e('domicilio_actual'))} disabled:bg-gray-100`}
        />
      </Campo>

      <fieldset className="border-t pt-4">
        <legend className="font-semibold text-text-primary pr-2">Contacto de emergencia</legend>
        <div className="grid gap-4 sm:grid-cols-2 mt-2">
          <CampoTexto {...props('ref_nombre')} label="Nombre y apellido" obligatorio maxLength={120} />
          <CampoTexto {...props('ref_celular')} label="Celular" obligatorio type="tel" inputMode="tel" ayuda={AYUDA_CELULAR} maxLength={20} />
          <CampoSelect {...props('ref_vinculo')} label="Vínculo" obligatorio opciones={VINCULOS_REFERENTE} />
          {ficha.ref_vinculo === 'Otro' && (
            <CampoTexto {...props('ref_vinculo_otro')} label="Especificá el vínculo" obligatorio maxLength={60} />
          )}
        </div>
      </fieldset>
    </div>
  )
}
