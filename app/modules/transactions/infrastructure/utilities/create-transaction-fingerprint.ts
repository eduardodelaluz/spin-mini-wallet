import 'server-only';
import { createHash } from 'node:crypto';

import type { ConfirmTransactionInput } from '../../application/confirm-transaction/contracts/confirm-transaction-input.interface';

/**
 * Genera una huella determinista de la solicitud.
 *
 * @remarks
 * La huella identifica el contenido de una
 * operación, no autentica al usuario.
 *
 * La clave de idempotencia no forma parte
 * del contenido utilizado para generar la huella.
 *
 * @param input - Solicitud de transferencia.
 * @returns Huella SHA-256 hexadecimal.
 */
export function createTransactionFingerprint(input: ConfirmTransactionInput): string {
  const payload = JSON.stringify([
    'transfer:v1',
    input.userId,
    input.recipientId,
    input.amountInCents,
    'MXN',
  ]);

  return createHash('sha256').update(payload, 'utf8').digest('hex');
}
