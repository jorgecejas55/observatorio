import NextAuth from 'next-auth'
import Google from 'next-auth/providers/google'
import Credentials from 'next-auth/providers/credentials'
import { compare } from 'bcryptjs'
import {
  getPermisosCached,
  getPermisosDeUsuario,
  getPasswordHashFromGas,
} from '@/lib/permisos/obs-admin-service'
import {
  aplicarResultadoPermisos,
  debeRefrescarPermisos,
  type ResultadoConsultaPermisos,
} from '@/lib/permisos/refresco'
import { autenticarAgente, agenteSigueHabilitado } from '@/lib/rrhh/usuarios-service'
import { refrescarTokenAgente } from '@/lib/rrhh/sesion'
import { autenticarUsuarioMunicipal, consultarUsuarioHabilitado } from '@/lib/municipios/autenticacion'
import { refrescarTokenMunicipal } from '@/lib/municipios/sesion'

// ── Anti-lockout ─────────────────────────────────────────────────────────────────
// Este email es super-admin incondicional: se evalúa ANTES de consultar GAS.
// Una caída del backend nunca bloquea al administrador.
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'jorgecejas55@gmail.com').toLowerCase().trim()

// ── Resolución de permisos ───────────────────────────────────────────────────────
async function resolverPermisos(email: string): Promise<ResultadoConsultaPermisos> {
  // 1. Bypass: ADMIN_EMAIL es admin incondicional (no depende de GAS)
  if (email.toLowerCase().trim() === ADMIN_EMAIL) {
    return { ok: true, rol: 'admin', modulos: [] }
  }

  // 2. Consultar GAS (con caché de 10 min)
  try {
    const permisos = await getPermisosCached(email)
    if (permisos && permisos.activo) {
      return { ok: true, rol: permisos.rol, modulos: permisos.modulos }
    }
    // 3. Usuario desconocido o inactivo → lector sin módulos
    return { ok: true, rol: 'lector', modulos: [] }
  } catch (error) {
    // GAS caído o lento: no es "sin permisos", el jwt conserva los claims previos
    console.error('[auth] Error resolviendo permisos para', email, error)
    return { ok: false }
  }
}

async function autorizarAgenteRrhh(email: string, password: string) {
  try {
    const agente = await autenticarAgente(email, password)
    if (!agente) return null
    return { id: agente.email, email: agente.email, name: agente.email, origen: 'rrhh' as const, idAgente: agente.idAgente }
  } catch (error) {
    // GAS RRHH caído o sin configurar: el login falla como credenciales inválidas.
    console.error('[auth] Error autenticando agente RRHH', error)
    return null
  }
}

async function autorizarUsuarioMunicipal(email: string, password: string) {
  try {
    const usuario = await autenticarUsuarioMunicipal(email, password)
    if (!usuario) return null
    const { nombre, municipioId, municipioSlug, rolMunicipal } = usuario
    return { id: usuario.email, email: usuario.email, name: nombre, origen: 'municipio' as const, municipioId, municipioSlug, rolMunicipal }
  } catch (error) {
    // GAS Municipios caído o sin configurar: el login falla como credenciales inválidas.
    console.error('[auth] Error autenticando usuario municipal', error)
    return null
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Contraseña', type: 'password' },
        // Lo envía /m/login: 'municipio' consulta SOLO el padrón municipal.
        ambito: { type: 'hidden' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const email = String(credentials.email).toLowerCase().trim()
        const password = String(credentials.password)

        if (credentials.ambito === 'municipio') return autorizarUsuarioMunicipal(email, password)

        // 1. Padrón OBS_Admin (personal del Observatorio y admins RRHH)
        const permisos = await getPermisosDeUsuario(email)
        const hash = permisos ? await getPasswordHashFromGas(email) : ''
        if (permisos && hash) {
          const valido = await compare(password, hash)
          return valido ? { id: email, email, name: permisos.nombre || email, origen: 'obs' as const } : null
        }

        // 2. Padrón de agentes RRHH (plan-rrhh.md §9.5 bis)
        return autorizarAgenteRrhh(email, password)
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account, user }) {
      const ahora = Date.now()
      if (user) {
        token.origen = user.origen ?? 'obs'
        token.idAgente = user.idAgente
        token.municipioId = user.municipioId
        token.municipioSlug = user.municipioSlug
        token.rolMunicipal = user.rolMunicipal
      }
      if (token.origen === 'municipio') {
        return refrescarTokenMunicipal(token, ahora, !!account, consultarUsuarioHabilitado)
      }
      if (token.origen === 'rrhh') {
        return refrescarTokenAgente(token, ahora, !!account, agenteSigueHabilitado)
      }
      if (token.email && debeRefrescarPermisos(token, ahora, !!account)) {
        const resultado = await resolverPermisos(token.email)
        Object.assign(token, aplicarResultadoPermisos(token, resultado, ahora))
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.rol = token.rol || 'lector'
        session.user.modulos = token.modulos || []
        session.user.origen = token.origen ?? 'obs'
        session.user.idAgente = token.idAgente
        session.user.municipioId = token.municipioId
        session.user.municipioSlug = token.municipioSlug
        session.user.rolMunicipal = token.rolMunicipal
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
  },
})
