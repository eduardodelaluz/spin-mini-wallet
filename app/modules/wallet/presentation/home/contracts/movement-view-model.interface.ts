import type { Currency } from '@shared/domain/types/currency.type';
import type { TransactionStatus } from '@modules/transactions/domain/types/transaction-status.type';

/**
 * Representa un movimiento financiero visible.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Contiene información serializable y no expone
 * métodos ni comportamientos del dominio.
 */
export interface MovementViewModel {
  /**
   * Identificador del movimiento.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly id: string;

  /**
   * Descripción visible del movimiento.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly description: string;

  /**
   * Importe expresado en centavos.
   *
   * @remarks
   * Tipo: `number`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly amountInCents: number;

  /**
   * Moneda del movimiento.
   *
   * @remarks
   * Tipo: `Currency`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly currency: Currency;

  /**
   * Fecha de creación en formato ISO 8601.
   *
   * @remarks
   * Tipo: `string`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly createdAt: string;

  /**
   * Estado actual de la transacción.
   *
   * @remarks
   * Tipo: `TransactionStatus`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly status: TransactionStatus;
}
