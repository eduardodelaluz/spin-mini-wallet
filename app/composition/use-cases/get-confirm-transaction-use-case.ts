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
 * Clave del mutex compartido por los segmentos HTTP del proceso.
 *
 * @remarks
 * Tipo: `unique symbol`. Acceso: privado al módulo. Mutabilidad: constante.
 */
const walletLockKey = Symbol.for('spin-mini-wallet.wallet-lock');

const processScope = globalThis as typeof globalThis & {
  /**
   * Mutex compartido aun cuando Next.js instancie módulos por segmento.
   *
   * @remarks
   * Tipo: `InMemoryKeyedLock`. Acceso: público por contrato. Mutabilidad: modificable durante la inicialización.
   */
  [walletLockKey]?: InMemoryKeyedLock;
};

/**
 * Compone el adaptador que protege la ejecución y el reconocimiento.
 *
 * @returns Adaptador financiero respaldado por la cartera persistida.
 */
export function getTransferExecutionAdapter(): HttpTransferExecutionAdapter {
  const client: HttpClient = getServerHttpClient();
  const contacts = new HttpContactRepository(client, new ContactMapper());
  return new HttpTransferExecutionAdapter(
    {
      repository: new HttpWalletAggregateRepository(client),
      recipients: new TransactionRecipientAdapter(contacts),
      outcomes: new RandomTransactionOutcomeProvider(),
      idempotency: new IdempotencyService(),
      lock: (processScope[walletLockKey] ??= new InMemoryKeyedLock()),
      idGenerator: new UuidGenerator(),
      clock: new SystemClock(),
    },
    true
  );
}

/**
 * Construye el caso de uso de confirmación.
 *
 * @returns Caso de uso configurado.
 */
export function getConfirmTransactionUseCase(): ConfirmTransactionUseCase {
  return new ConfirmTransactionUseCase(getTransferExecutionAdapter());
}
