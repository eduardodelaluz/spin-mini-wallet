import type { ApplicationError } from '../errors/application.error';

import type { DomainError } from '@shared/domain/errors/domain.error';

/**
 * Representa los errores esperados durante una
 * operación de aplicación.
 */
export type OperationError = DomainError | ApplicationError;
