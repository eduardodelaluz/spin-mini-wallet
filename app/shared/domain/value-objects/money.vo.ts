import type { Currency } from '../types/currency.type';
import type { Result } from '../result/result.type';

import { DomainError } from '../errors/domain.error';
import { failure } from '../result/failure';
import { success } from '../result/success';

/**
 * Representa una cantidad monetaria no negativa.
 *
 * @remarks
 * Almacena el dinero mediante enteros seguros
 * expresados en centavos.
 *
 * Es un Value Object inmutable. Las operaciones
 * aritméticas generan nuevas instancias.
 */
export class Money {
  /**
   * Cantidad monetaria expresada en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   *
   * Debe ser un entero seguro mayor o igual a cero.
   */
  private readonly amountInCents: number;

  /**
   * Moneda asociada a la cantidad.
   *
   * @remarks
   * - Tipo: `Currency`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly currencyCode: Currency;

  /**
   * Construye una cantidad previamente validada.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * Las instancias deben crearse mediante `create`.
   *
   * @param cents - Cantidad entera en centavos.
   * @param currency - Moneda de la cantidad.
   */
  private constructor(cents: number, currency: Currency) {
    this.amountInCents = cents;
    this.currencyCode = currency;

    Object.freeze(this);
  }

  /**
   * Crea una cantidad monetaria válida.
   *
   * @remarks
   * Acceso: público y estático (`public static`).
   *
   * @param cents - Cantidad de tipo `number`
   * expresada en centavos.
   *
   * @param currency - Moneda de tipo `Currency`.
   *
   * @returns Resultado con Money o un error de dominio.
   */
  public static create(cents: number, currency: Currency = 'MXN'): Result<Money, DomainError> {
    if (!Number.isSafeInteger(cents) || cents < 0) {
      return failure(new DomainError('INVALID_MONEY', 'La cantidad monetaria no es válida.'));
    }

    if (currency !== 'MXN') {
      return failure(new DomainError('CURRENCY_MISMATCH', 'La moneda no está admitida.'));
    }

    return success(new Money(cents, currency));
  }

  /**
   * Obtiene la cantidad en centavos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: público (`public`).
   * - Mutabilidad: propiedad calculada de solo lectura.
   */
  public get cents(): number {
    return this.amountInCents;
  }

  /**
   * Obtiene la moneda de la cantidad.
   *
   * @remarks
   * - Tipo: `Currency`.
   * - Acceso: público (`public`).
   * - Mutabilidad: propiedad calculada de solo lectura.
   */
  public get currency(): Currency {
    return this.currencyCode;
  }

  /**
   * Suma otra cantidad monetaria.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * No modifica las instancias originales.
   *
   * @param other - Cantidad de tipo `Money`.
   *
   * @returns Nueva cantidad o error de dominio.
   */
  public add(other: Money): Result<Money, DomainError> {
    if (this.currency !== other.currency) {
      return failure(new DomainError('CURRENCY_MISMATCH', 'Las monedas deben coincidir.'));
    }

    return Money.create(this.cents + other.cents, this.currency);
  }

  /**
   * Resta una cantidad monetaria.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * No permite generar un saldo negativo.
   *
   * @param other - Cantidad de tipo `Money`.
   *
   * @returns Nueva cantidad o error de dominio.
   */
  public subtract(other: Money): Result<Money, DomainError> {
    if (this.currency !== other.currency) {
      return failure(new DomainError('CURRENCY_MISMATCH', 'Las monedas deben coincidir.'));
    }

    if (other.cents > this.cents) {
      return failure(new DomainError('INSUFFICIENT_FUNDS', 'El saldo disponible es insuficiente.'));
    }

    return Money.create(this.cents - other.cents, this.currency);
  }

  /**
   * Compara dos cantidades monetarias.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param other - Cantidad de tipo `Money`.
   *
   * @returns Valor `boolean` que indica si ambas
   * cantidades y monedas son iguales.
   */
  public equals(other: Money): boolean {
    return this.cents === other.cents && this.currency === other.currency;
  }
}
