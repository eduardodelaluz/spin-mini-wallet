import { describe, expect, it, vi } from 'vitest';

import { Contact } from '@modules/contacts/domain/entities/contact.entity';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import { TransactionRecipientAdapter } from './transaction-recipient.adapter';

const contact = {
  id: 'contact-001',
  userId: 'user-001',
  name: 'Contacto sintético',
  reference: 'demo-001',
  favorite: true,
};

describe('TransactionRecipientAdapter', () => {
  it.each([
    [unwrapResult(Contact.create(contact)), { id: contact.id, name: contact.name }],
    [unwrapResult(Contact.create({ ...contact, userId: 'user-other' })), null],
    [null, null],
  ])('proyecta solo destinatarios del titular', async (found, expected) => {
    const findByIdAndUserId = vi.fn().mockResolvedValue(found);
    const adapter = new TransactionRecipientAdapter({
      findByIdAndUserId,
      findByReferenceAndUserId: vi.fn(),
      findFavorites: vi.fn(),
      save: vi.fn(),
    });
    await expect(adapter.findByIdAndUserId(contact.id, contact.userId)).resolves.toEqual(expected);
    expect(findByIdAndUserId).toHaveBeenCalledExactlyOnceWith(contact.id, contact.userId);
  });
});
