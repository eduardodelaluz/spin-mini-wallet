import 'server-only';
import { randomUUID } from 'node:crypto';
import { SignJWT, jwtVerify } from 'jose';

import type { SessionConfig } from '@config/security/session-config.interface';
import type { SessionServicePort } from '../../application/ports/session-service.port';
import type { Session } from '../../application/session/contracts/session.interface';
import { isValidResourceId } from '@shared/application/validation/is-valid-resource-id';

/**
 * Implementa sesiones simuladas mediante JWT.
 *
 * @remarks
 * La firma protege la integridad del token,
 * pero no cifra su contenido.
 *
 * No representa un sistema de autenticación
 * financiera productivo.
 */
export class SignedSessionService implements SessionServicePort {
  /**
   * Clave criptográfica de firma.
   *
   * @remarks
   * - Tipo: `Uint8Array`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura de la referencia.
   */
  private readonly secret: Uint8Array;

  /**
   * Duración de la sesión en segundos.
   *
   * @remarks
   * - Tipo: `number`.
   * - Acceso: privado (`private`).
   * - Mutabilidad: solo lectura (`readonly`).
   */
  private readonly ttlSeconds: number;

  /**
   * Construye el servicio de sesiones.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param config - Configuración de seguridad.
   */
  public constructor(config: SessionConfig) {
    this.secret = new TextEncoder().encode(config.secret);

    this.ttlSeconds = config.ttlSeconds;
  }

  /**
   * Genera una sesión firmada.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param userId - Identificador del usuario.
   * @returns Token firmado.
   */
  public async create(userId: string): Promise<string> {
    if (!isValidResourceId(userId)) {
      throw new Error('El identificador del usuario no es válido.');
    }

    return new SignJWT({})
      .setProtectedHeader({
        alg: 'HS256',
        typ: 'JWT',
      })
      .setSubject(userId)
      .setIssuer('spin-mini-wallet')
      .setAudience('spin-mini-wallet-web')
      .setJti(randomUUID())
      .setIssuedAt()
      .setExpirationTime(`${this.ttlSeconds}s`)
      .sign(this.secret);
  }

  /**
   * Verifica una sesión firmada.
   *
   * @remarks
   * Acceso: público (`public`).
   *
   * @param token - Token recibido.
   * @returns Sesión válida o null.
   */
  public async verify(token: string): Promise<Session | null> {
    try {
      const { payload } = await jwtVerify(token, this.secret, {
        algorithms: ['HS256'],
        issuer: 'spin-mini-wallet',
        audience: 'spin-mini-wallet-web',
        typ: 'JWT',
        requiredClaims: ['sub', 'jti', 'iat', 'exp'],
      });

      if (
        typeof payload.sub !== 'string' ||
        typeof payload.jti !== 'string' ||
        typeof payload.iat !== 'number' ||
        typeof payload.exp !== 'number' ||
        !isValidResourceId(payload.sub)
      ) {
        return null;
      }

      return Object.freeze({
        id: payload.jti,
        userId: payload.sub,
        issuedAt: payload.iat,
        expiresAt: payload.exp,
      });
    } catch {
      return null;
    }
  }
}
