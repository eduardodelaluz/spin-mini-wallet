import type { MovementViewModel } from './movement-view-model.interface';
import type { ResourceState } from './resource-state.type';
import type { WalletSummary } from './wallet-summary.interface';

/**
 * Representa la información requerida por Home.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Permite representar errores independientes
 * en el saldo y los movimientos recientes.
 */
export interface HomeViewModel {
  /**
   * Nombre visible del usuario autenticado.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly userName: string;

  /**
   * Resultado de consultar el saldo.
   *
   * @remarks
   * Tipo: `ResourceState<WalletSummary>`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly wallet: ResourceState<WalletSummary>;

  /**
   * Resultado de consultar los movimientos.
   *
   * @remarks
   * Tipo: `ResourceState<ReadonlyArray<MovementViewModel>>`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly movements: ResourceState<ReadonlyArray<MovementViewModel>>;
}
