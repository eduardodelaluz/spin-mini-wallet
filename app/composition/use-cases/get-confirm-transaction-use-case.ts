import 'server-only';

import { getServerHttpClient } from '@composition/http/get-server-http-client';
import { InMemoryKeyedLock } from '@shared/infrastructure/concurrency/in-memory-keyed-lock';
import { UuidGenerator } from '@shared/infrastructure/identity/uuid-generator';
import { SystemClock } from '@shared/infrastructure/time/system-clock';
import { ContactMapper } from '@modules/contacts/infrastructure/mappers/contact.mapper';
import { HttpContactRepository } from '@modules/contacts/infrastructure/repositories/http-contact.repository';
import { ConfirmTransactionUseCase } from '@modules/transactions/application/confirm-transaction/confirm-transaction.use-case';
import { HttpWalletAggregateRepository } from '@modules/transactions/infrastructure/repositories/http-wallet-aggregate.repository';
import { TransactionRecipientAdapter } from '@modules/transactions/infrastructure/adapters/transaction-recipient.adapter';
import { HttpTransferExecutionAdapter } from '@modules/transactions/infrastructure/adapters/http-transfer-execution.adapter';
import { RandomTransactionOutcomeProvider } from '@modules/transactions/infrastructure/providers/random-transaction-outcome.provider';
import { IdempotencyService } from '@modules/transactions/infrastructure/services/idempotency.service';
import type { HttpClient } from '@shared/application/ports/http/http-client.interface';

/**
 * Mecanismo compartido de exclusión mutua.
 *
 * @remarks
 * - Tipo: `InMemoryKeyedLock`.
 * - Acceso: privado al módulo.
 * - Mutabilidad: solo lectura de la referencia.
 *
 * Su alcance está limitado a esta instancia
 * del módulo dentro del proceso Node.js.
 */
const WALLET_LOCK: InMemoryKeyedLock = new InMemoryKeyedLock();

/**
 * Construye el caso de uso de confirmación.
 *
 * @returns Caso de uso configurado.
 */
export function getConfirmTransactionUseCase(): ConfirmTransactionUseCase {
  const client: HttpClient = getServerHttpClient();
  const contacts = new HttpContactRepository(client, new ContactMapper());
  const execution = new HttpTransferExecutionAdapter({
    repository: new HttpWalletAggregateRepository(client),
    recipients: new TransactionRecipientAdapter(contacts),
    outcomes: new RandomTransactionOutcomeProvider(),
    idempotency: new IdempotencyService(),
    lock: WALLET_LOCK,
    idGenerator: new UuidGenerator(),
    clock: new SystemClock(),
  });

  return new ConfirmTransactionUseCase(execution);
}
