import type { ComponentSize } from '@shared/presentation/design-system/contracts/component-size.type';

/**
 * Propiedades del indicador visual de carga.
 */
export interface SpinnerProps {
  /**
   * Tamaño visual del indicador.
   *
   * @remarks
   * Tipo: `ComponentSize`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly size?: ComponentSize;

  /**
   * Texto accesible asociado al estado de carga.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly label?: string;

  /**
   * Determina si el indicador es exclusivamente decorativo.
   *
   * @remarks
   * Tipo: `boolean`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly decorative?: boolean;

  /**
   * Clases CSS adicionales.
   *
   * @remarks
   * Tipo: `string`.
   * Acceso: público por contrato.
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly className?: string;
}
