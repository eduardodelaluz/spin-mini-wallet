import 'server-only';

import { getSessionConfig } from '@config/security/get-session-config';
import { SignedSessionService } from '@modules/authentication/infrastructure/session/signed-session.service';
import type { SessionServicePort } from '@modules/authentication/application/ports/session-service.port';

/**
 * Construye el servicio de sesiones.
 *
 * @returns Implementación del puerto de sesión.
 */
export function getSessionService(): SessionServicePort {
  return new SignedSessionService(getSessionConfig());
}
