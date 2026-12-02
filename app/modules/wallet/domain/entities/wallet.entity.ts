import type { WalletProps } from '../contracts/wallet-props.interface';
import type { Result } from '@shared/domain/result/result.type';
import type { Money } from '@shared/domain/value-objects/money.vo';
import { DomainError } from '@shared/domain/errors/domain.error';
import { failure } from '@shared/domain/result/failure';
import { success } from '@shared/domain/result/success';

/**
 * Representa una cartera financiera perteneciente
 * a un usuario.
 *
 * @remarks
 * Protege las invariantes relacionadas con el saldo.
 * Las operaciones generan nuevas instancias.
 */
export class Wallet {
  /**
   * Identificador único de la cartera.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly id: string;

  /**
   * Identificador del usuario propietario.
   *
   * @remarks
   * - Tipo: `string`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  public readonly userId: string;

  /**
   * Saldo disponible de la cartera.
   *
   * @remarks
   * - Tipo: `Money`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly availableBalance: Money;

  /**
   * Construye una cartera previamente validada.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param props - Propiedades de tipo `WalletProps`.
   */
  private constructor(props: WalletProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.availableBalance = props.balance;

    Object.freeze(this);
  }

  /**
   * Crea una cartera financiera válida.
   *
   * @remarks
   * Acceso: público y estático (`public static`).
   *
   * @param props - Información de la cartera.
   *
   * @returns Cartera válida o error de dominio.
   */
  public static create(props: WalletProps): Result<Wallet, DomainError> {
    const id = props.id.trim();
    const userId = props.userId.trim();

    if (!id || !userId) {
      return failure(
        new DomainError(
          'INVALID_WALLET',
          'La cartera debe tener un identificador y un propietario.'
        )
      );
    }

    return success(new Wallet({ id, userId, balance: props.balance }));
  }

  /**
   * Obtiene el saldo disponible.
   *
   * @remarks
   * - Tipo: `Money`.
   * - Acceso: público (`public`).
   * - Mutabilidad: solo lectura.
   */
  public get balance(): Money {
    return this.availableBalance;
  }

  /**
   * Determina si existe saldo suficiente.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param amount - Cantidad monetaria requerida.
   *
   * @returns Indicador de disponibilidad de fondos.
   */
  public canDebit(amount: Money): boolean {
    return this.balance.currency === amount.currency && this.balance.cents >= amount.cents;
  }

  /**
   * Genera un nuevo estado después de un cargo.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * Implementa la regla RN-002 y conserva intacta
   * la instancia original.
   *
   * @param amount - Cantidad monetaria del cargo.
   *
   * @returns Nueva cartera o error de dominio.
   */
  public debit(amount: Money): Result<Wallet, DomainError> {
    if (amount.cents === 0) {
      return failure(new DomainError('INVALID_AMOUNT', 'El cargo debe ser mayor que cero.'));
    }

    const result: Result<Money, DomainError> = this.balance.subtract(amount);

    if (!result.ok) {
      return result;
    }

    return success(
      new Wallet({
        id: this.id,
        userId: this.userId,
        balance: result.value,
      })
    );
  }
}
