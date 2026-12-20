import type { Metadata } from 'next'
import FormLoginMunicipio from '@/components/municipios/FormLoginMunicipio'
import { METADATA_SIN_INDEXAR } from '@/lib/seo/sin-indexar'

export const metadata: Metadata = { ...METADATA_SIN_INDEXAR, title: 'Ingreso de municipios' }

type Props = { searchParams: Promise<{ motivo?: string }> }

export default async function LoginMunicipioPage({ searchParams }: Props) {
  const { motivo } = await searchParams
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-widest text-text-secondary">Observatorio de Turismo</p>
        <h1 className="text-xl font-bold text-text-primary mb-1">Ingreso de municipios</h1>
        <p className="text-sm text-text-secondary mb-6">
          Usá el email y la contraseña que te dio el administrador de tu municipio.
        </p>
        {motivo === 'sin-acceso' && (
          <p role="alert" className="text-sm rounded-lg bg-amber-50 border border-amber-200 text-amber-800 p-3 mb-4">
            Tu municipio no está habilitado en este momento. Consultá con el Observatorio.
          </p>
        )}
        <FormLoginMunicipio />
      </div>
    </main>
  )
}
