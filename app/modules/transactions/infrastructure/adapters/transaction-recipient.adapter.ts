import type { ContactRepository } from '@modules/contacts/application/ports/contact-repository.port';
import type { TransactionRecipientPort } from '../../application/ports/transaction-recipient.port';
import type { TransactionRecipient } from '../../application/confirm-transaction/contracts/transaction-recipient.interface';
import type { Contact } from '@modules/contacts/domain/entities/contact.entity';

/**
 * Adapta el módulo Contacts al contrato
 * requerido por Transactions.
 */
export class TransactionRecipientAdapter implements TransactionRecipientPort {
  /**
   * Puerto de acceso a contactos.
   *
   * @remarks
   * - Tipo: `ContactRepository`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly repository: ContactRepository;

  /**
   * Construye el adaptador.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param repository - Repositorio de contactos.
   */
  public constructor(repository: ContactRepository) {
    this.repository = repository;
  }

  /**
   * Recupera un destinatario autorizado.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param recipientId - Identificador del destinatario.
   * @param userId - Identificador del propietario.
   * @returns Proyección del destinatario o null.
   */
  public async findByIdAndUserId(
    recipientId: string,
    userId: string
  ): Promise<TransactionRecipient | null> {
    const contact: Contact | null = await this.repository.findByIdAndUserId(recipientId, userId);

    if (!contact || contact.userId !== userId) {
      return null;
    }

    return {
      id: contact.id,
      name: contact.name,
    };
  }
}
