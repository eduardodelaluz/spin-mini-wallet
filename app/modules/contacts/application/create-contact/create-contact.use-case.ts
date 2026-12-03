import type { UseCase } from '@shared/application/contracts/use-case.interface';
import type { IdGenerator } from '@shared/application/ports/id-generator.port';
import type { OperationError } from '@shared/application/types/operation-error.type';
import type { Result } from '@shared/domain/result/result.type';
import { success } from '@shared/domain/result/success';
import { failure } from '@shared/domain/result/failure';
import { ApplicationError } from '@shared/application/errors/application.error';
import { normalizeOperationError } from '@shared/application/errors/normalize-operation-error';
import { Contact } from '../../domain/entities/contact.entity';
import type { ContactRepository } from '../ports/contact-repository.port';
import type { CreateContactInput } from './contracts/create-contact-input.interface';
import { isValidContactInput } from './is-valid-contact-input';
import type { DomainError } from '@shared/domain/errors/domain.error';

/**
 * Registra un destinatario para el usuario.
 */
export class CreateContactUseCase implements UseCase<
  CreateContactInput,
  Result<Contact, OperationError>
> {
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
   * Generador de identificadores.
   *
   * @remarks
   * - Tipo: `IdGenerator`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly idGenerator: IdGenerator;

  /**
   * Construye el caso de uso.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param repository - Repositorio de contactos.
   * @param idGenerator - Generador de identificadores.
   */
  public constructor(repository: ContactRepository, idGenerator: IdGenerator) {
    this.repository = repository;
    this.idGenerator = idGenerator;
  }

  /**
   * Valida y registra un contacto.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param input - Información del destinatario.
   * @returns Contacto registrado o error.
   */
  public async execute(input: CreateContactInput): Promise<Result<Contact, OperationError>> {
    if (!isValidContactInput(input)) {
      return failure(
        new ApplicationError('INVALID_INPUT', 'Los datos del contacto no son válidos.')
      );
    }

    try {
      const reference = input.reference.trim();
      const existing: Contact | null = await this.repository.findByReferenceAndUserId(
        reference,
        input.userId
      );

      if (existing) {
        return failure(
          new ApplicationError('CONTACT_ALREADY_EXISTS', 'El destinatario ya está registrado.')
        );
      }

      const result: Result<Contact, DomainError> = Contact.create({
        id: this.idGenerator.generate(),
        userId: input.userId,
        name: input.name.trim(),
        reference,
        favorite: input.favorite,
      });

      if (!result.ok) {
        return result;
      }

      await this.repository.save(result.value);

      return success(result.value);
    } catch (error) {
      return failure(normalizeOperationError(error));
    }
  }
}
