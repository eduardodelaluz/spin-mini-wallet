import Joi from 'joi';

import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { ApplicationError } from '@shared/application/errors/application.error';
import { validateDto } from '@shared/infrastructure/validation/validate-dto';
import { mapHttpError } from '@shared/infrastructure/http/errors/map-http-error';
import type { WalletRepository } from '@modules/wallet/application/ports/wallet-repository.port';
import type { Wallet } from '@modules/wallet/domain/entities/wallet.entity';
import type { WalletDto } from '../dto/wallet.dto';
import type { WalletMapper } from '../mappers/wallet.mapper';
import { WALLET_SCHEMA } from '../schemas/wallet.schema';
import type { HttpResponse } from '@shared/application/ports/http/http-response.interface';

/**
 * Implementa el acceso HTTP a carteras financieras.
 */
export class HttpWalletRepository implements WalletRepository {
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
   * Transformador de carteras.
   *
   * @remarks
   * - Tipo: `WalletMapper`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly mapper: WalletMapper;

  /**
   * Construye el repositorio.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param httpClient - Cliente HTTP.
   * @param mapper - Transformador de carteras.
   */
  public constructor(httpClient: HttpClient, mapper: WalletMapper) {
    this.httpClient = httpClient;
    this.mapper = mapper;
  }

  /**
   * Recupera la cartera de un usuario.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param userId - Identificador del propietario.
   * @returns Cartera encontrada o null.
   */
  public async findByUserId(userId: string): Promise<Wallet | null> {
    try {
      const response: HttpResponse<unknown> = await this.httpClient.get<unknown>('/wallets', {
        params: { userId },
      });

      const wallets: WalletDto[] = validateDto<WalletDto[]>(
        Joi.array<WalletDto[]>().items(WALLET_SCHEMA.optional()).required(),
        response.data
      );

      const wallet: WalletDto | undefined = wallets[0];

      if (wallets.length === 0) {
        return null;
      }

      if (wallets.length !== 1 || !wallet || wallet.userId !== userId) {
        throw new ApplicationError('INVALID_RESPONSE', 'La cartera recibida no corresponde.');
      }

      return this.mapper.map(wallet);
    } catch (error) {
      throw mapHttpError(error);
    }
  }
}
