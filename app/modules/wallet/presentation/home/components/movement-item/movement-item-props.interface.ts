import type { MovementViewModel } from '../../contracts/movement-view-model.interface';

/**
 * Define las propiedades de un movimiento visible.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface MovementItemProps {
  /**
   * Información del movimiento.
   *
   * @remarks
   * Tipo: `MovementViewModel`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly movement: MovementViewModel;
}
