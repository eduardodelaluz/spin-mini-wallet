import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';
import { ApplicationError } from '@shared/application/errors/application.error';

/**
 * Obtiene una entidad válida desde un resultado
 * producido por el dominio.
 *
 * @remarks
 * Se utiliza al reconstruir información persistida.
 * Un incumplimiento de las invariantes representa
 * información externa inconsistente.
 *
 * @typeParam TData - Tipo de entidad o Value Object.
 * @param result - Resultado de construcción.
 * @returns Instancia válida del dominio.
 * @throws ApplicationError cuando la información
 * no cumple las reglas del dominio.
 */
export function resolveDomainResult<TData>(result: Result<TData, DomainError>): TData {
  if (!result.ok) {
    throw new ApplicationError('INVALID_RESPONSE', 'La información recibida es inconsistente.');
  }

  return result.value;
}
