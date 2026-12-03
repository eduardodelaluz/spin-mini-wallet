import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApplicationError } from '@shared/application/errors/application.error';
import type { IdGenerator } from '@shared/application/ports/id-generator.port';
import { Contact } from '../../domain/entities/contact.entity';
import type { ContactRepository } from '../ports/contact-repository.port';
import type { CreateContactInput } from './contracts/create-contact-input.interface';
import { CreateContactUseCase } from './create-contact.use-case';
import type { Result } from '@shared/domain/result/result.type';
import type { DomainError } from '@shared/domain/errors/domain.error';
import type { OperationError } from '@shared/application/types/operation-error.type';

describe('Registro de contactos', (): void => {
  const repository = {
    findFavorites: vi.fn<ContactRepository['findFavorites']>(),
    findByIdAndUserId: vi.fn<ContactRepository['findByIdAndUserId']>(),
    findByReferenceAndUserId: vi.fn<ContactRepository['findByReferenceAndUserId']>(),
    save: vi.fn<ContactRepository['save']>(),
  } satisfies ContactRepository;
  const generator = {
    generate: vi.fn<IdGenerator['generate']>(),
  } satisfies IdGenerator;
  const useCase = new CreateContactUseCase(repository, generator);
  const input: CreateContactInput = {
    userId: 'user-001',
    name: 'Contacto Demo',
    reference: 'mock-005',
    favorite: true,
  };

  beforeEach((): void => {
    vi.resetAllMocks();

    generator.generate.mockReturnValue('contact-test-001');

    repository.findByReferenceAndUserId.mockResolvedValue(null);
    repository.save.mockResolvedValue(undefined);
  });

  it('debe registrar un contacto válido', async (): Promise<void> => {
    const result: Result<Contact, OperationError> = await useCase.execute(input);

    expect(result).toMatchObject({
      ok: true,
      value: {
        id: 'contact-test-001',
        userId: 'user-001',
        reference: 'mock-005',
      },
    });
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it('debe rechazar un contacto duplicado', async (): Promise<void> => {
    const existing: Result<Contact, DomainError> = Contact.create({
      id: 'contact-existing',
      ...input,
    });

    if (!existing.ok) {
      throw existing.error;
    }

    repository.findByReferenceAndUserId.mockResolvedValue(existing.value);

    expect(await useCase.execute(input)).toMatchObject({
      ok: false,
      error: {
        code: 'CONTACT_ALREADY_EXISTS',
      },
    });
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('debe rechazar un nombre vacío', async (): Promise<void> => {
    expect(
      await useCase.execute({
        ...input,
        name: ' ',
      })
    ).toMatchObject({
      ok: false,
      error: {
        code: 'INVALID_INPUT',
      },
    });
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('debe manejar errores de persistencia', async (): Promise<void> => {
    repository.save.mockRejectedValue(
      new ApplicationError('TIMEOUT', 'Tiempo de espera agotado.', true)
    );

    expect(await useCase.execute(input)).toMatchObject({
      ok: false,
      error: {
        code: 'TIMEOUT',
      },
    });
  });
});
