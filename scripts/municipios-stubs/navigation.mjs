// Reemplaza a 'next/navigation': lanza, como el original, pero con el destino legible.
export function redirect(destino) { throw new Error(`redirect:${destino}`) }
export function notFound() { throw new Error('notFound') }
