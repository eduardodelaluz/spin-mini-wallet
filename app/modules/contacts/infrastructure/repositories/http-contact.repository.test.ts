import { describe, expect, it, vi } from 'vitest';

import { createHttpReadFixture } from '@tests/helpers/create-http-read-fixture';
import { unwrapResult } from '@tests/helpers/unwrap-result';
import { Contact } from '../../domain/entities/contact.entity';
import { ContactMapper } from '../mappers/contact.mapper';
import { HttpContactRepository } from './http-contact.repository';

const contact = {
  id: 'contact-001',
  userId: 'user-001',
  name: 'Contacto de prueba',
  reference: 'cert-078',
  favorite: true,
};

describe('HttpContactRepository', () => {
  it('acepta una búsqueda por referencia sin resultados antes de registrar', async () => {
    const { client, get } = createHttpReadFixture([]);
    const repository = new HttpContactRepository(client, new ContactMapper());

    await expect(
      repository.findByReferenceAndUserId(contact.reference, contact.userId)
    ).resolves.toBeNull();
    expect(get).toHaveBeenCalledWith('/contacts', {
      params: { reference: contact.reference, userId: contact.userId },
    });
  });

  it('excluye contactos ajenos y contactos sin favorito', async () => {
    const { client, get } = createHttpReadFixture([
      contact,
      { ...contact, id: 'contact-002', favorite: false },
      { ...contact, id: 'contact-other', userId: 'user-other' },
    ]);
    const repository = new HttpContactRepository(client, new ContactMapper());

    await expect(repository.findFavorites(contact.userId)).resolves.toEqual([contact]);
    expect(get).toHaveBeenCalledWith('/contacts', {
      params: { userId: contact.userId, favorite: true },
    });
    await expect(repository.findByIdAndUserId(contact.id, contact.userId)).resolves.toMatchObject(
      contact
    );
    await expect(repository.findByIdAndUserId('contact-other', contact.userId)).resolves.toBeNull();
    await expect(
      repository.findByReferenceAndUserId(contact.reference, 'user-other')
    ).resolves.toMatchObject({
      id: 'contact-other',
    });
  });

  it('rechaza resultados duplicados o sin contrato', async () => {
    const { client, get } = createHttpReadFixture([contact, contact]);
    const repository = new HttpContactRepository(client, new ContactMapper());

    await expect(repository.findByIdAndUserId(contact.id, contact.userId)).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
    get.mockResolvedValue({ data: [{}] });
    await expect(repository.findFavorites(contact.userId)).rejects.toMatchObject({
      code: 'INVALID_RESPONSE',
    });
  });

  it('persiste una sola vez y valida la identidad de la respuesta', async () => {
    const { client } = createHttpReadFixture(null);
    const post = vi.mocked(client.post);
    post.mockResolvedValue({
      data: contact,
      status: 201,
      correlationId: 'cert-078',
      attempts: 1,
      durationMs: 1,
    });
    const repository = new HttpContactRepository(client, new ContactMapper());
    const entity = unwrapResult(Contact.create(contact));

    await expect(repository.save(entity)).resolves.toBeUndefined();
    expect(post).toHaveBeenCalledExactlyOnceWith('/contacts', contact, { skipRetry: true });
    post.mockResolvedValue({
      data: { ...contact, id: 'contact-other' },
      status: 201,
      correlationId: 'cert-078',
      attempts: 1,
      durationMs: 1,
    });
    await expect(repository.save(entity)).rejects.toMatchObject({ code: 'INVALID_RESPONSE' });
  });
});
