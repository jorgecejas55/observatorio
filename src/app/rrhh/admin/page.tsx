import Link from 'next/link'
import { requireAdminRrhhPage } from '@/lib/rrhh/gates'

const SECCIONES = [
  { href: '/rrhh/admin/agentes', icono: 'fa-address-book', titulo: 'Agentes', texto: 'Fichas, carga asistida y padrón en Excel.' },
  { href: '/rrhh/admin/licencias', icono: 'fa-calendar-check', titulo: 'Licencias', texto: 'Carga, anulación y constancias.' },
  { href: '/rrhh/admin/licencias/metricas', icono: 'fa-chart-column', titulo: 'Métricas', texto: 'Licencias y días por dependencia, artículo y mes.' },
  { href: '/rrhh/admin/usuarios', icono: 'fa-users', titulo: 'Usuarios', texto: 'Alta de agentes, contraseñas y bloqueos.' },
  { href: '/rrhh/admin/configuracion', icono: 'fa-sliders', titulo: 'Configuración', texto: 'Artículos de licencia y agrupamientos.' },
  { href: '/rrhh/mi-ficha', icono: 'fa-id-card', titulo: 'Mi ficha', texto: 'Tu propia ficha de personal.' },
]

export default async function RrhhAdminPage() {
  await requireAdminRrhhPage()

  return (
    <div>
      <h1 className="section-title mb-4">Administración de personal</h1>
      <div className="grid gap-3 sm:grid-cols-2">
        {SECCIONES.map((s) => (
          <Link key={s.href} href={s.href} className="card card-hover p-4 flex gap-3 items-start">
            <i className={`fa-solid ${s.icono} text-primary text-xl w-8`} aria-hidden />
            <div>
              <p className="font-semibold text-text-primary">{s.titulo}</p>
              <p className="text-sm text-text-secondary">{s.texto}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
