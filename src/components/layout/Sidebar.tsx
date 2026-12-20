'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { tieneAcceso } from '@/lib/permisos'
import type { ModuloKey } from '@/lib/permisos/modulos'

interface NavItem {
  href: string
  label: string
  icon: string
  /** Módulo requerido para ver este item (si no se especifica, visible para todos los logueados) */
  modulo?: ModuloKey
  /** true = formulario de carga; requiere estar logueado (cualquier rol), no aparece en la vista pública */
  requiereSesion?: boolean
}

interface NavGroup {
  label: string
  icon: string
  color: string
  items: NavItem[]
}

const NAV: NavGroup[] = [
  // ── Vista pública: tableros e informes, sin formularios de carga ──
  {
    label: 'Informes Técnicos',
    icon: 'fa-file-lines',
    color: 'text-teal-600',
    items: [
      { href: '/informes/ocio', label: 'Turismo de Ocio', icon: 'fa-umbrella-beach' },
      { href: '/informes/mice', label: 'Turismo MICE', icon: 'fa-calendar-star' },
    ],
  },
  {
    label: 'Estadísticas',
    icon: 'fa-chart-column',
    color: 'text-primary',
    items: [
      { href: '/estadisticas/perfil-visitante', label: 'Perfil del visitante', icon: 'fa-chart-bar' },
      { href: '/estadisticas/eventos', label: 'Dashboard de eventos', icon: 'fa-calendar-check' },
      { href: '/estadisticas/digital', label: 'Canales digitales', icon: 'fa-chart-line' },
      { href: '/estadisticas/catu', label: 'Catu Bot', icon: 'fa-robot' },
    ],
  },
  {
    label: 'Oferta de Servicios',
    icon: 'fa-hotel',
    color: 'text-accent',
    items: [
      { href: '/oferta', label: 'Estructura de la Oferta', icon: 'fa-database' },
      { href: '/oferta/alojamientos', label: 'Alojamientos (No Reg.)', icon: 'fa-house-chimney' },
      { href: '/oferta/cobertura-transporte', label: 'Cobertura de Transporte', icon: 'fa-bus' },
    ],
  },
  {
    label: 'Accesibilidad Turística',
    icon: 'fa-wheelchair',
    color: 'text-teal-500',
    items: [
      { href: '/accesibilidad', label: 'Inventario de atractivos', icon: 'fa-map-location-dot' },
      { href: '/accesibilidad-gastronomica', label: 'Acc. Gastronomía', icon: 'fa-utensils' },
    ],
  },
  // ── Carga de datos: requiere sesión, oculto en vista pública ──
  {
    label: 'Turismo de Ocio',
    icon: 'fa-umbrella-beach',
    color: 'text-orange-500',
    items: [
      { href: '/ocio/encuesta', label: 'Encuesta turista', icon: 'fa-clipboard-list', requiereSesion: true },
      { href: '/ocio/ingresos', label: 'Ingresos atractivos', icon: 'fa-ticket', requiereSesion: true },
      { href: '/ocio/ingresos/casa-la-puna', label: 'Casa de la Puna', icon: 'fa-mountain-sun', modulo: 'atractivos-casa-puna' },
      { href: '/ocio/ingresos/pueblo-perdido', label: 'Pueblo Perdido', icon: 'fa-archway', modulo: 'atractivos-pueblo-perdido' },
      { href: '/ocio/camping', label: 'Camping municipal', icon: 'fa-campground', requiereSesion: true },
    ],
  },
  {
    label: 'Turismo de Eventos',
    icon: 'fa-calendar-star',
    color: 'text-purple-500',
    items: [
      { href: '/eventos/registro', label: 'Registro de evento', icon: 'fa-calendar-plus', requiereSesion: true },
      { href: '/eventos/encuesta', label: 'Encuesta demanda', icon: 'fa-clipboard-question', requiereSesion: true },
    ],
  },
  {
    label: 'Casa de Catamarca',
    icon: 'fa-house-building',
    color: 'text-teal-600',
    items: [
      { href: '/casa-catamarca/encuesta', label: 'Cargar encuesta', icon: 'fa-clipboard-list', requiereSesion: true },
      { href: '/casa-catamarca/dashboard', label: 'Panel operativo', icon: 'fa-chart-pie', modulo: 'casa-catamarca' },
    ],
  },
  {
    label: 'Análisis de Calidad',
    icon: 'fa-star-half-stroke',
    color: 'text-yellow-500',
    items: [
      { href: '/calidad/atractivos', label: 'Calidad atractivos', icon: 'fa-landmark', requiereSesion: true },
      { href: '/calidad/servicios', label: 'Calidad servicios', icon: 'fa-concierge-bell', requiereSesion: true },
      { href: '/calidad/bus', label: 'Calidad bus turístico', icon: 'fa-bus', requiereSesion: true },
      { href: '/calidad/percepcion', label: 'Percepción social', icon: 'fa-people-group', requiereSesion: true },
    ],
  },
]

/** Items de la sección Admin (siempre visibles para logueados, salvo los que tienen módulo) */
const ADMIN_ITEMS: NavItem[] = [
  { href: '/estadisticas/indicadores', label: 'Cargar indicadores mensuales', icon: 'fa-table-list', requiereSesion: true },
  { href: '/admin/ocupacion', label: 'Ocupación Hotelera', icon: 'fa-hotel', modulo: 'ocupacion' },
  { href: '/admin/informes-auto', label: 'Agente informes', icon: 'fa-robot', modulo: 'informes-auto' },
  { href: '/admin/informes', label: 'Cargar informe', icon: 'fa-file-arrow-up', modulo: 'informes' },
  { href: '/admin/metricas', label: 'Métricas', icon: 'fa-chart-simple', modulo: 'metricas' },
  { href: '/admin/municipios', label: 'Municipios', icon: 'fa-city', modulo: 'municipios' },
  { href: '/admin/usuarios', label: 'Usuarios', icon: 'fa-users-gear', modulo: 'usuarios' },
  { href: '/admin/config', label: 'Configuración', icon: 'fa-gear', modulo: 'config' },
]

function NavLink({ href, label, icon, onNavigate }: NavItem & { onNavigate?: () => void }) {
  const pathname = usePathname()
  const active = pathname === href

  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-200 ${
        active
          ? 'bg-primary/10 text-primary font-semibold'
          : 'text-text-secondary hover:text-primary hover:bg-gray-100'
      }`}
    >
      <i className={`fa-solid ${icon} w-4 text-center text-xs`} />
      {label}
    </Link>
  )
}

interface SidebarProps {
  open: boolean
  /** false al restaurar el estado guardado, para que no se vea abrirse en cada carga */
  animado: boolean
  onNavigate: () => void
}

export default function Sidebar({ open, animado, onNavigate }: SidebarProps) {
  const { data: session } = useSession()
  // Un usuario municipal ve el Observatorio como público: su panel está en /m
  const estaLogueado = !!session?.user && session.user.origen !== 'municipio'
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    'Turismo de Ocio': true,
    'Turismo de Eventos': true,
    'Casa de Catamarca': true,
    'Informes Técnicos': true,
    'Oferta de Servicios': true,
    'Accesibilidad Turística': true,
    'Análisis de Calidad': true,
    'Estadísticas': true,
  })

  const toggle = (label: string) =>
    setOpenGroups((prev) => ({ ...prev, [label]: !prev[label] }))

  /** Filtra items según los permisos del usuario */
  const visibleItems = (items: NavItem[]) =>
    items.filter((item) => {
      if (item.requiereSesion && !estaLogueado) return false // formulario de carga: oculto en vista pública
      if (!item.modulo) return true // sin módulo → visible para todos los logueados (o público si no requiere sesión)
      if (!session?.user) return false // requiere módulo pero no hay sesión
      return tieneAcceso(session.user, item.modulo)
    })

  /** Filtra grupos: solo se muestran si tienen al menos un item visible */
  const visibleGroups = NAV.filter((group) => visibleItems(group.items).length > 0)

  /** Items admin visibles */
  const adminVisibles = estaLogueado ? visibleItems(ADMIN_ITEMS) : []

  return (
    <>
      <aside data-app-sidebar className={`flex flex-col fixed top-16 left-0 bottom-0 w-64 bg-white border-r border-gray-100 overflow-y-auto z-40 ${animado ? 'transition-transform duration-300' : ''} ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <nav className="p-4 flex flex-col gap-1">
          {/* Dashboard */}
          <NavLink href="/dashboard" label="Dashboard" icon="fa-chart-pie" onNavigate={onNavigate} />

          <div className="my-2 border-t border-gray-100" />

          {visibleGroups.map((group) => (
            <div key={group.label} className="mb-1">
              <button
                onClick={() => toggle(group.label)}
                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider text-text-secondary hover:text-primary transition-colors"
              >
                <i className={`fa-solid ${group.icon} ${group.color} text-sm w-4 text-center`} />
                <span className="flex-1 text-left">{group.label}</span>
                <i
                  className={`fa-solid fa-chevron-down text-xs transition-transform duration-200 ${
                    openGroups[group.label] ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openGroups[group.label] && (
                <div className="ml-3 pl-3 border-l border-gray-100 flex flex-col gap-0.5 mt-0.5">
                  {visibleItems(group.items).map((item) => (
                    <NavLink key={item.href} {...item} onNavigate={onNavigate} />
                  ))}
                </div>
              )}
            </div>
          ))}

          {adminVisibles.length > 0 && (
            <>
              <div className="my-2 border-t border-gray-100" />

              {/* Admin — solo usuarios con al menos un módulo admin */}
              <div className="mb-1">
                <button
                  onClick={() => toggle('admin')}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider text-text-secondary hover:text-primary transition-colors"
                >
                  <i className="fa-solid fa-shield-halved text-primary text-sm w-4 text-center" />
                  <span className="flex-1 text-left">Administración</span>
                  <i
                    className={`fa-solid fa-chevron-down text-xs transition-transform duration-200 ${
                      openGroups['admin'] ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {openGroups['admin'] && (
                  <div className="ml-3 pl-3 border-l border-gray-100 flex flex-col gap-0.5 mt-0.5">
                    {adminVisibles.map((item) => (
                      <NavLink key={item.href} {...item} onNavigate={onNavigate} />
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </nav>
      </aside>
    </>
  )
}
