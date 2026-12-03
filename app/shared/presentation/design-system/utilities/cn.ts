import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';

import { twMerge } from 'tailwind-merge';

/**
 * Combina clases CSS condicionales y resuelve
 * conflictos entre utilidades de Tailwind CSS.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Las clases proporcionadas al final tienen prioridad
 * cuando pertenecen al mismo grupo de utilidades.
 *
 * @param inputs - Clases, arreglos u objetos condicionales.
 * @returns Cadena de clases CSS normalizada.
 *
 * @example
 * ```typescript
 * cn('px-2', 'px-4', { hidden: false });
 * // Resultado: 'px-4'
 * ```
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
