import { describe, expect, it } from 'vitest';

import { Contact } from './contact.entity';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';

describe('Entidad Contact', (): void => {
  it('debe crear un contacto favorito', (): void => {
    const contact: Contact = unwrapResult(
      Contact.create({
        id: 'contact-001',
        userId: 'user-001',
        name: 'Contacto de prueba',
        reference: 'mock-001',
        favorite: true,
      })
    );

    expect(contact.id).toBe('contact-001');
    expect(contact.userId).toBe('user-001');
    expect(contact.favorite).toBe(true);
  });

  it('debe permitir contactos que no son favoritos', (): void => {
    const contact: Contact = unwrapResult(
      Contact.create({
        id: 'contact-002',
        userId: 'user-001',
        name: 'Contacto',
        reference: 'mock-002',
        favorite: false,
      })
    );

    expect(contact.favorite).toBe(false);
  });

  it.each(['id', 'userId', 'name', 'reference'] as const)(
    'debe rechazar un contacto sin %s',
    (field: 'id' | 'userId' | 'name' | 'reference'): void => {
      const result: Result<Contact, DomainError> = Contact.create({
        id: 'contact-001',
        userId: 'user-001',
        name: 'Contacto',
        reference: 'mock-001',
        favorite: true,
        [field]: ' ',
      });

      expect(result.ok).toBe(false);
    }
  );
});
