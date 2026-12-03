import Joi from 'joi';

import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { ApplicationError } from '@shared/application/errors/application.error';
import { HttpError } from '@shared/infrastructure/http/errors/http-error';
import { mapHttpError } from '@shared/infrastructure/http/errors/map-http-error';
import { validateDto } from '@shared/infrastructure/validation/validate-dto';
import type { UserRepository } from '@modules/authentication/application/ports/user-repository.port';
import type { User } from '@modules/authentication/domain/entities/user.entity';
import type { UserDto } from '../dto/user.dto';
import type { UserMapper } from '../mappers/user.mapper';
import { USER_SCHEMA } from '../schemas/user.schema';
import type { HttpResponse } from '@shared/application/ports/http/http-response.interface';

/**
 * Implementa la recuperación de usuarios
 * mediante servicios HTTP.
 */
export class HttpUserRepository implements UserRepository {
  /**
   * Puerto de comunicación HTTP.
   *
   * @remarks
   * - Tipo: `HttpClient`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly httpClient: HttpClient;

  /**
   * Transformador de usuarios.
   *
   * @remarks
   * - Tipo: `UserMapper`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly mapper: UserMapper;

  /**
   * Construye el repositorio.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param httpClient - Cliente HTTP inyectado.
   * @param mapper - Transformador de usuarios.
   */
  public constructor(httpClient: HttpClient, mapper: UserMapper) {
    this.httpClient = httpClient;
    this.mapper = mapper;
  }

  /**
   * Recupera un usuario por su identificador.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param id - Identificador del usuario.
   * @returns Usuario encontrado o null.
   */
  public async findById(id: string): Promise<User | null> {
    try {
      const response: HttpResponse<unknown> = await this.httpClient.get<unknown>(`/users/${id}`);
      const dto: UserDto = validateDto(USER_SCHEMA, response.data);

      if (dto.id !== id) {
        throw new ApplicationError('INVALID_RESPONSE', 'El usuario recibido no corresponde.');
      }

      return this.mapper.map(dto);
    } catch (error) {
      if (error instanceof HttpError && error.status === 404) {
        return null;
      }

      throw mapHttpError(error);
    }
  }

  /**
   * Recupera un usuario por email o teléfono.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param identifier - Email o teléfono normalizado.
   * @returns Usuario encontrado o null.
   */
  public async findByIdentifier(identifier: string): Promise<User | null> {
    try {
      const params = identifier.includes('@') ? { email: identifier } : { phone: identifier };
      const response: HttpResponse<unknown> = await this.httpClient.get<unknown>('/users', {
        params,
      });
      const users: UserDto[] = validateDto<UserDto[]>(
        Joi.array<UserDto[]>().items(USER_SCHEMA).required(),
        response.data
      );

      return this.resolveUser(users, identifier);
    } catch (error) {
      throw mapHttpError(error);
    }
  }

  /**
   * Resuelve el resultado de una búsqueda.
   *
   * @remarks
   * Acceso: privado (`private`).
   *
   * @param users - Usuarios recuperados.
   * @param identifier - Identificador solicitado.
   * @returns Usuario encontrado o null.
   */
  private resolveUser(users: readonly UserDto[], identifier: string): User | null {
    const user: UserDto | undefined = users[0];

    if (users.length === 0) {
      return null;
    }

    if (users.length !== 1 || !user || ![user.email, user.phone].includes(identifier)) {
      throw new ApplicationError('INVALID_RESPONSE', 'La búsqueda devolvió datos inconsistentes.');
    }

    return this.mapper.map(user);
  }
}
