import type { HttpErrorCode } from '@shared/infrastructure/http/errors/http-error-code.type';

/**
 * Catálogo de mensajes visibles de autenticación.
 *
 * @remarks
 * Tipo: `Readonly<Partial<Record<HttpErrorCode, string>>>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura.
 *
 * Traduce códigos técnicos a mensajes comprensibles
 * sin exponer información interna del servidor.
 */
export const LOGIN_ERROR_MESSAGES: Readonly<Partial<Record<HttpErrorCode, string>>> = Object.freeze(
  {
    HTTP_UNAUTHORIZED: 'No fue posible iniciar sesión con los datos proporcionados.',
    HTTP_NETWORK_ERROR: 'No fue posible establecer comunicación. Intenta nuevamente.',
    HTTP_TIMEOUT: 'La solicitud tardó demasiado. Intenta nuevamente.',
    HTTP_RATE_LIMIT: 'Se realizaron demasiados intentos. Intenta más tarde.',
    HTTP_SERVER_ERROR: 'El servicio no está disponible temporalmente.',
  }
);
