/** Un email pertenece a un solo padrón (plan-municipios.md §3.2). Solo servidor. */

import { esEmailSuperadmin } from '@/lib/permisos/superadmin'
import { getUsuariosAdmin } from '@/lib/permisos/obs-admin-service'
import { llamarRrhh } from '@/lib/rrhh/gasClient'

export class EmailEnOtroPadronError extends Error {
  constructor(readonly padron: 'Observatorio' | 'RRHH') {
    super(`El email ya existe en el padrón de ${padron}`)
    this.name = 'EmailEnOtroPadronError'
  }
}

/** Incluye usuarios inactivos: podrían reactivarse. Si un padrón no responde, lanza. */
export async function exigirEmailFueraDeOtrosPadrones(email: string): Promise<void> {
  // ADMIN_EMAIL es superadmin por su email y puede no figurar en OBS_Admin.
  if (esEmailSuperadmin(email)) throw new EmailEnOtroPadronError('Observatorio')
  const [usuariosObs, agenteRrhh] = await Promise.all([
    getUsuariosAdmin(),
    llamarRrhh<object | null>('usuarios/credenciales', { email }),
  ])
  if (usuariosObs.some((u) => u.email.toLowerCase().trim() === email)) {
    throw new EmailEnOtroPadronError('Observatorio')
  }
  if (agenteRrhh) throw new EmailEnOtroPadronError('RRHH')
}
