/** Reduce el logo en el navegador. Siempre PNG, para conservar la transparencia. */

const LADO_MAXIMO = 800

export async function prepararLogo(archivo: File): Promise<File> {
  const imagen = await createImageBitmap(archivo)
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(imagen.width * escala)
  canvas.height = Math.round(imagen.height * escala)
  canvas.getContext('2d')?.drawImage(imagen, 0, 0, canvas.width, canvas.height)
  imagen.close()
  const blob = await new Promise<Blob | null>((resolver) => canvas.toBlob(resolver, 'image/png'))
  if (!blob) throw new Error('No se pudo procesar la imagen. Probá con otra.')
  return new File([blob], 'logo.png', { type: 'image/png' })
}
