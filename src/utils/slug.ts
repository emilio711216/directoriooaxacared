
export function toSlug(s: string): string {
  if (!s) return '';
  return s
    .toLowerCase()
    .normalize('NFD') // Normaliza a componentes (ej. 'é' -> 'e' + '´')
    .replace(/[\u0300-\u036f]/g, '') // Elimina diacríticos
    .replace(/[^a-z0-9]+/g, '-') // Reemplaza no alfanuméricos con -
    .replace(/(^-|-$)+/g, ''); // Elimina guiones al inicio/final
}
