import type { IdGenerator } from '@shared/application/ports/id-generator.port';

/**
 * Genera identificadores UUID mediante
 * la API criptográfica nativa.
 */
export class UuidGenerator implements IdGenerator {
  /**
   * Genera un identificador UUID.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @returns Identificador único.
   */
  public generate(): string {
    return globalThis.crypto.randomUUID();
  }
}
