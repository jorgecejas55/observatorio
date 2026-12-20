// Reemplaza a '@/lib/municipios/registro' (caché de Next + GAS).
export const obtenerMunicipioPorSlug = async (slug) => globalThis.__municipios.find((m) => m.slug === slug) ?? null
