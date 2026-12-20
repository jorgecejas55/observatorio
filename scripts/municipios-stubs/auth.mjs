// Reemplaza a '@/auth' en los tests: la sesión la fija cada caso.
export const auth = async () => (globalThis.__usuario ? { user: globalThis.__usuario } : null)
