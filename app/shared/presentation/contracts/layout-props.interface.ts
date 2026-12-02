import type { ReactNode } from 'react';

/**
 * Define las propiedades necesarias para un layout.
 *
 * @remarks
 * Permite establecer un contrato reutilizable para
 * componentes responsables de organizar contenido.
 */
export interface LayoutProps {
  /**
   * Contenido que será renderizado dentro del layout.
   *
   * @remarks
   * - Tipo: `ReactNode`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura (`readonly`).
   *
   * Puede contener elementos React, texto,
   * colecciones de elementos o contenido vacío.
   */
  readonly children: ReactNode;
}
