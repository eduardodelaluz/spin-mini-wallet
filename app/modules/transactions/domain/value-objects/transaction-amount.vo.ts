import type { Result } from '@shared/domain/result/result.type';
import { DomainError } from '@shared/domain/errors/domain.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';
import { Money } from '@shared/domain/value-objects/money.vo';

/**
 * Representa una cantidad válida para realizar
 * una transferencia.
 *
 * @remarks
 * Implementa la regla RN-001:
 * el monto debe ser estrictamente mayor que cero.
 */
export class TransactionAmount {
  /**
   * Cantidad monetaria validada.
   *
   * @remarks
   * - Tipo: `Money`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly money: Money;

  /**
   * Construye un monto previamente validado.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param money - Cantidad de tipo `Money`.
   */
  private constructor(money: Money) {
    this.money = money;

    Object.freeze(this);
  }

  /**
   * Crea un monto válido para una transferencia.
   *
   * @remarks
   * Acceso: público y estático (`public static`).
   *
   * @param cents - Cantidad de tipo `number`
   * expresada en centavos.
   *
   * @returns Monto válido o error de dominio.
   */
  public static create(cents: number): Result<TransactionAmount, DomainError> {
    if (!Number.isSafeInteger(cents) || cents <= 0) {
      return failure(
        new DomainError(
          'INVALID_AMOUNT',
          'El monto debe ser mayor que cero y expresarse en centavos enteros.'
        )
      );
    }

    const result: Result<Money, DomainError> = Money.create(cents);

    if (!result.ok) {
      return result;
    }

    return success(new TransactionAmount(result.value));
  }

  /**
   * Obtiene el monto expresado en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura.
   */
  public get cents(): number {
    return this.money.cents;
  }

  /**
   * Obtiene la representación monetaria del monto.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @returns Value Object inmutable de tipo `Money`.
   */
  public toMoney(): Money {
    return this.money;
  }
}
