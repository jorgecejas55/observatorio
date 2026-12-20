import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/seo/paginas-publicas'

// Pantallas internas y formularios de carga: no aportan a la búsqueda pública
const RUTAS_PRIVADAS = [
  '/admin',
  '/api',
  '/login',
  '/sin-acceso',
  '/ocio/encuesta',
  '/ocio/ingresos',
  '/ocio/camping',
  '/eventos',
  '/casa-catamarca',
  '/calidad',
  '/estadisticas/indicadores',
  '/rrhh', // datos personales del personal de la Secretaría
  '/m/login',
  '/m/*/admin', // paneles de los municipios
  '/mice', // directorio temporal del QR del programa de distinciones (también lleva noindex)
]

export default function robots(): MetadataRoute.Robots {
  // Los deploys de preview (*.vercel.app) no se indexan: duplicarían el sitio oficial
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: RUTAS_PRIVADAS },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
