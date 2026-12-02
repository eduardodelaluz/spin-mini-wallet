import type { Money } from '@shared/domain/value-objects/money.vo';

/**
 * Define la información necesaria para representar
 * una cartera financiera.
 */
export interface WalletProps {
  /**
   * Identificador único de la cartera.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly id: string;

  /**
   * Identificador del usuario propietario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly userId: string;

  /**
   * Saldo disponible.
   *
   * @remarks
   * - Tipo: `Money`.
   * - Acceso: público por contrato.
   * - Mutabilidad: solo lectura.
   */
  readonly balance: Money;
}
