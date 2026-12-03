import type { KeyedLockPort } from '@shared/application/ports/keyed-lock.port';

/**
 * Implementa exclusión mutua mediante
 * una cola de promesas por recurso.
 *
 * @remarks
 * Su alcance está limitado a una instancia
 * del proceso JavaScript.
 *
 * No implementa bloqueo distribuido.
 */
export class InMemoryKeyedLock implements KeyedLockPort {
  /**
   * Última promesa de cada cola de ejecución.
   *
   * @remarks
   * - Tipo: `Map<string, Promise<void>>`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura de la referencia
   *   (`readonly`); contenido modificable.
   */
  private readonly queues: Map<string, Promise<void>> = new Map();

  /**
   * Ejecuta una operación de forma exclusiva.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * El bloqueo se libera incluso cuando
   * la operación produce una excepción.
   *
   * @typeParam TResult - Resultado esperado.
   * @param key - Recurso protegido.
   * @param operation - Operación asíncrona.
   * @returns Resultado de la operación.
   */
  public async runExclusive<TResult>(
    key: string,
    operation: () => Promise<TResult>
  ): Promise<TResult> {
    const previous: Promise<void> = this.queues.get(key) ?? Promise.resolve();
    let release!: () => void;
    const current = new Promise<void>((resolve): void => {
      release = resolve;
    });

    this.queues.set(key, current);

    await previous;

    try {
      return await operation();
    } finally {
      release();

      if (this.queues.get(key) === current) {
        this.queues.delete(key);
      }
    }
  }
}
