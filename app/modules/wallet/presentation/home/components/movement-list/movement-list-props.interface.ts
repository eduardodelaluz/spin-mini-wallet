import type { MovementViewModel } from '../../contracts/movement-view-model.interface';

/**
 * Define las propiedades de la lista de movimientos.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface MovementListProps {
  /**
   * Movimientos disponibles para presentación.
   *
   * @remarks
   * Tipo: `ReadonlyArray<MovementViewModel>`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly movements: ReadonlyArray<MovementViewModel>;
}
