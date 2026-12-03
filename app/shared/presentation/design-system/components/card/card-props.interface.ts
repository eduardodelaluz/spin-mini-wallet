import type { ComponentPropsWithRef } from 'react';

/**
 * Propiedades de una superficie de contenido.
 */
export interface CardProps extends ComponentPropsWithRef<'div'> {
  /**
   * Determina si la superficie presenta elevación.
   *
   * @remarks
   * Tipo: `boolean`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly elevated?: boolean;
}
