/** Clase y atributos de accesibilidad de un input con o sin error. */

export function ariaError(id: string, error?: string) {
  return {
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? `${id}-error` : undefined,
  }
}

export function claseInput(error?: string): string {
  return error ? 'input border-red-500' : 'input'
}
