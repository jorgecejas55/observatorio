/**
 * API del padrón de agentes RRHH (solo admin RRHH).
 *
 * GET   — listar usuarios-agentes
 * POST  — alta { email, apellido, nombres } → devuelve la contraseña UNA vez
 * PATCH — { email, accion: 'reset' | 'activar' | 'desactivar' } ('reset' devuelve la contraseña)
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminRrhhApi } from '@/lib/rrhh/gates'
import { avisoEmailMunicipal } from '@/lib/municipios/autenticacion'
import { getPermisosDeUsuario } from '@/lib/permisos/obs-admin-service'
import { esEmailSuperadmin } from '@/lib/permisos/superadmin'
import {
  cambiarEstadoAgente,
  crearUsuarioAgente,
  listarUsuariosAgentes,
  resetearPasswordAgente,
} from '@/lib/rrhh/usuarios-service'
import { leerJson, limitarRrhh, respuestaDeErrorRrhh } from '@/lib/rrhh/api-respuestas'

const emailSchema = z.string().trim().toLowerCase().pipe(z.email('Email inválido'))

const altaSchema = z.object({
  email: emailSchema,
  apellido: z.string().trim().min(1, 'Falta el apellido').max(80),
  nombres: z.string().trim().min(1, 'Faltan los nombres').max(80),
})

const accionSchema = z.object({
  email: emailSchema,
  accion: z.enum(['reset', 'activar', 'desactivar']),
})

export async function GET() {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  try {
    return NextResponse.json({ data: await listarUsuariosAgentes() })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'usuarios GET')
  }
}

export async function POST(req: NextRequest) {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 20)
  if (limitado) return limitado

  const datos = altaSchema.safeParse(await leerJson(req))
  if (!datos.success) {
    return NextResponse.json({ error: datos.error.issues[0]?.message ?? 'Datos inválidos' }, { status: 400 })
  }

  try {
    // Un email del Observatorio entra siempre por OBS_Admin: como agente nunca podría loguearse.
    // El superadmin lo es por su email y puede no figurar en OBS_Admin.
    if (esEmailSuperadmin(datos.data.email) || (await getPermisosDeUsuario(datos.data.email))) {
      return NextResponse.json(
        { error: 'Ese email ya es usuario del Observatorio. Usá otro email para el agente.' },
        { status: 409 },
      )
    }
    // En paralelo con el alta: solo avisa, nunca la frena.
    const avisoPendiente = avisoEmailMunicipal(datos.data.email)
    const { password } = await crearUsuarioAgente({ ...datos.data, actor: session.user!.email! })
    return NextResponse.json({ data: { email: datos.data.email, password, aviso: await avisoPendiente } }, { status: 201 })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'usuarios POST')
  }
}

export async function PATCH(req: NextRequest) {
  const session = await requireAdminRrhhApi()
  if (session instanceof NextResponse) return session
  const limitado = limitarRrhh(req, 20)
  if (limitado) return limitado

  const datos = accionSchema.safeParse(await leerJson(req))
  if (!datos.success) return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })

  const { email, accion } = datos.data
  const actor = session.user!.email!
  try {
    if (accion === 'reset') {
      const { password } = await resetearPasswordAgente(email, actor)
      return NextResponse.json({ data: { email, password } })
    }
    await cambiarEstadoAgente(email, accion === 'activar', actor)
    return NextResponse.json({ data: { email } })
  } catch (error) {
    return respuestaDeErrorRrhh(error, 'usuarios PATCH')
  }
}
