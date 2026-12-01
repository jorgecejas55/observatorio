import FormLoginRrhh from '@/components/rrhh/FormLoginRrhh'

export default function RrhhLoginPage() {
  return (
    <div className="card max-w-md mx-auto p-6 sm:p-8">
      <h1 className="text-xl font-bold text-text-primary mb-1">Ingresar</h1>
      <p className="text-sm text-text-secondary mb-6">
        Usá el email y la contraseña que te dio la administración de la Secretaría.
      </p>
      <FormLoginRrhh />
    </div>
  )
}
