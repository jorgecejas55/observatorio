/**
 * Compresión de constancias en el navegador (plan-rrhh.md §7): lado mayor de
 * 1600 px y JPEG con calidad 0,8. Los PDF pasan sin cambios.
 */

const LADO_MAXIMO = 1600
const CALIDAD_JPEG = 0.8

function nombreJpg(nombre: string): string {
  return nombre.replace(/\.[^.]+$/, '') + '.jpg'
}

export async function prepararConstancia(archivo: File): Promise<File> {
  if (!archivo.type.startsWith('image/')) return archivo
  const imagen = await createImageBitmap(archivo)
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(imagen.width * escala)
  canvas.height = Math.round(imagen.height * escala)
  const ctx = canvas.getContext('2d')
  if (!ctx) return archivo
  ctx.drawImage(imagen, 0, 0, canvas.width, canvas.height)
  imagen.close()
  const blob = await new Promise<Blob | null>((resolver) => canvas.toBlob(resolver, 'image/jpeg', CALIDAD_JPEG))
  return blob ? new File([blob], nombreJpg(archivo.name), { type: 'image/jpeg' }) : archivo
}
