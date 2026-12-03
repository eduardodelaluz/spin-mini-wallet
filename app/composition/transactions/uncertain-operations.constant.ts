import 'server-only';

import { InMemoryUncertainOperations } from '@modules/transactions/infrastructure/services/in-memory-uncertain-operations';

/**
 * Registro compartido de operaciones inciertas.
 *
 * @remarks
 * - Tipo: `InMemoryUncertainOperations`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura de la referencia.
 */
export const UNCERTAIN_OPERATIONS: InMemoryUncertainOperations = new InMemoryUncertainOperations();
