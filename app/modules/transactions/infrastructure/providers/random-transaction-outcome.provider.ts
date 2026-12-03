import type { TransactionOutcomeProvider } from '../../application/ports/transaction-outcome-provider.port';
import type { TransactionOutcome } from '../../application/confirm-transaction/types/transaction-outcome.type';

/**
 * Genera escenarios aleatorios para
 * demostrar el comportamiento de la aplicación.
 *
 * @remarks
 * No utiliza servicios financieros reales.
 */
export class RandomTransactionOutcomeProvider implements TransactionOutcomeProvider {
  /**
   * Función generadora de números aleatorios.
   *
   * @remarks
   * - Tipo: `() => number`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   *
   * Debe generar valores en el intervalo [0, 1).
   */
  private readonly random: () => number;

  /**
   * Construye el proveedor de escenarios.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param random - Generador aleatorio sustituible.
   */
  public constructor(random: () => number = Math.random) {
    this.random = random;
  }

  /**
   * Selecciona un escenario aleatorio.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @returns Resultado de la simulación.
   */
  public async resolve(): Promise<TransactionOutcome> {
    const value = this.random();

    if (!Number.isFinite(value) || value < 0 || value >= 1) {
      return 'unknown-error';
    }

    if (value < 0.6) {
      return 'success';
    }

    if (value < 0.7) {
      return 'network-error';
    }

    if (value < 0.8) {
      return 'insufficient-funds';
    }

    if (value < 0.9) {
      await new Promise<void>((resolve): void => {
        setTimeout(resolve, 2000);
      });

      return 'timeout';
    }

    return 'unknown-error';
  }
}
