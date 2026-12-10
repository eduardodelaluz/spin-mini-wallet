import 'server-only';
import Joi from 'joi';

import type { HttpClient } from '@shared/application/ports/http/http-client.interface';
import { ApplicationError } from '@shared/application/errors/application.error';
import { mapHttpError } from '@shared/infrastructure/http/errors/map-http-error';
import { validateDto } from '@shared/infrastructure/validation/validate-dto';
import type { WalletAggregateDto } from '../dto/wallet-aggregate.dto';
import type { ConfirmationReservationDto } from '../dto/confirmation-reservation.dto';
import type { WalletUpdateDto } from '../dto/wallet-update.dto';
import { WALLET_AGGREGATE_SCHEMA } from '../schemas/wallet-aggregate.schema';
import { validateWalletAggregate } from '../utilities/validate-wallet-aggregate';
import type { HttpResponse } from '@shared/application/ports/http/http-response.interface';

/**
 * Compara una reserva validada con el valor que se solicitó persistir.
 *
 * @param actual - Valor recibido de la persistencia.
 * @param expected - Reserva solicitada o su eliminación explícita.
 * @returns Verdadero si se comprobó el estado esperado.
 */
function matchesConfirmationReservation(
  actual: ConfirmationReservationDto | null | undefined,
  expected: ConfirmationReservationDto | null
): boolean {
  if (!actual || !expected) return actual === expected;
  return (
    actual.key === expected.key &&
    actual.fingerprint === expected.fingerprint &&
    actual.phase === expected.phase
  );
}

/**
 * Administra el agregado financiero persistido
 * en el servicio JSON Server.
 */
export class HttpWalletAggregateRepository {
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
   * Construye el repositorio.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param httpClient - Cliente HTTP configurado.
   */
  public constructor(httpClient: HttpClient) {
    this.httpClient = httpClient;
  }

  /**
   * Recupera el agregado financiero del usuario.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param userId - Identificador del propietario.
   * @returns Agregado encontrado o null.
   */
  public async findByUserId(userId: string): Promise<WalletAggregateDto | null> {
    try {
      const response: HttpResponse<unknown> = await this.httpClient.get<unknown>('/wallets', {
        params: { userId },
      });
      const wallets: WalletAggregateDto[] = validateDto<WalletAggregateDto[]>(
        Joi.array<WalletAggregateDto[]>().items(WALLET_AGGREGATE_SCHEMA.optional()).required(),
        response.data
      );

      if (wallets.length === 0) {
        return null;
      }

      const wallet: WalletAggregateDto | undefined = wallets[0];

      if (wallets.length !== 1 || !wallet || wallet.userId !== userId) {
        throw new ApplicationError('INVALID_RESPONSE', 'La cartera recibida no corresponde.');
      }

      validateWalletAggregate(wallet);

      return wallet;
    } catch (error) {
      throw mapHttpError(error);
    }
  }

  /**
   * Actualiza los atributos financieros del agregado.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * La escritura no permite reintentos automáticos.
   * Una respuesta fallida no garantiza que
   * la escritura no haya sido ejecutada.
   *
   * @param walletId - Identificador de la cartera.
   * @param update - Atributos que serán modificados.
   * @returns Agregado actualizado.
   */
  public async update(walletId: string, update: WalletUpdateDto): Promise<WalletAggregateDto> {
    try {
      const response: HttpResponse<unknown> = await this.httpClient.patch<unknown, WalletUpdateDto>(
        `/wallets/${encodeURIComponent(walletId)}`,
        update,
        {
          skipRetry: true,
        }
      );
      const wallet: WalletAggregateDto = validateDto(WALLET_AGGREGATE_SCHEMA, response.data);

      validateWalletAggregate(wallet);

      if (
        wallet.id !== walletId ||
        wallet.version !== update.version ||
        wallet.balanceInCents !== update.balanceInCents ||
        (update.confirmationReservation !== undefined &&
          !matchesConfirmationReservation(
            wallet.confirmationReservation,
            update.confirmationReservation
          ))
      ) {
        throw new ApplicationError(
          'INVALID_RESPONSE',
          'No fue posible verificar la actualización.'
        );
      }

      return wallet;
    } catch (error) {
      throw mapHttpError(error);
    }
  }

  /**
   * Escribe y verifica la reserva persistida sin cambiar valores financieros.
   *
   * @param wallet - Agregado leído dentro de la sección crítica.
   * @param reservation - Reserva nueva o eliminación verificada.
   * @returns Agregado actualizado con la reserva solicitada.
   */
  public async updateConfirmationReservation(
    wallet: WalletAggregateDto,
    reservation: ConfirmationReservationDto | null
  ): Promise<WalletAggregateDto> {
    try {
      const response = await this.httpClient.patch<
        unknown,
        Pick<WalletAggregateDto, 'confirmationReservation'>
      >(
        `/wallets/${encodeURIComponent(wallet.id)}`,
        { confirmationReservation: reservation },
        { skipRetry: true }
      );
      const updated = validateDto(WALLET_AGGREGATE_SCHEMA, response.data);
      validateWalletAggregate(updated);

      if (
        updated.id !== wallet.id ||
        updated.userId !== wallet.userId ||
        updated.version !== wallet.version ||
        updated.balanceInCents !== wallet.balanceInCents ||
        !matchesConfirmationReservation(updated.confirmationReservation, reservation)
      ) {
        throw new ApplicationError(
          'INVALID_RESPONSE',
          'La reserva de confirmación no pudo verificarse.'
        );
      }

      return updated;
    } catch (error) {
      throw mapHttpError(error);
    }
  }
}
