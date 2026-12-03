import type { HttpProblemCode } from '../contracts/http-problem-code.type';
import type { HttpProblemDefinition } from '../contracts/http-problem-definition.interface';

/**
 * Catálogo de errores públicos del BFF.
 *
 * @remarks
 * - Tipo: `Readonly<Record<HttpProblemCode, HttpProblemDefinition>>`.
 * - Acceso: público mediante exportación del módulo.
 * - Mutabilidad: solo lectura.
 *
 * Evita exponer mensajes internos de infraestructura.
 */
export const HTTP_PROBLEM_CATALOG: Readonly<Record<HttpProblemCode, HttpProblemDefinition>> = {
  INVALID_MONEY: {
    status: 422,
    title: 'Importe inválido',
    detail: 'El importe recibido no es válido.',
  },
  INVALID_AMOUNT: {
    status: 422,
    title: 'Monto inválido',
    detail: 'El monto debe ser mayor que cero.',
  },
  INSUFFICIENT_FUNDS: {
    status: 409,
    title: 'Saldo insuficiente',
    detail: 'No cuentas con saldo suficiente.',
  },
  RECIPIENT_REQUIRED: {
    status: 422,
    title: 'Destinatario requerido',
    detail: 'Selecciona un destinatario.',
  },
  INVALID_USER: {
    status: 422,
    title: 'Usuario inválido',
    detail: 'La información del usuario no es válida.',
  },
  INVALID_WALLET: {
    status: 422,
    title: 'Cartera inválida',
    detail: 'No fue posible procesar la cartera.',
  },
  INVALID_CONTACT: {
    status: 422,
    title: 'Contacto inválido',
    detail: 'Verifica los datos del contacto.',
  },
  INVALID_TRANSACTION: {
    status: 422,
    title: 'Transacción inválida',
    detail: 'Verifica los datos de la transferencia.',
  },
  INVALID_TRANSACTION_STATE: {
    status: 409,
    title: 'Estado inválido',
    detail: 'La operación no puede cambiar de estado.',
  },
  CURRENCY_MISMATCH: {
    status: 422,
    title: 'Moneda inválida',
    detail: 'La moneda no es compatible.',
  },
  NETWORK_ERROR: {
    status: 503,
    title: 'Error de comunicación',
    detail: 'No fue posible establecer comunicación.',
  },
  TIMEOUT: {
    status: 504,
    title: 'Tiempo de espera agotado',
    detail: 'La operación excedió el tiempo de espera.',
  },
  UNKNOWN_ERROR: {
    status: 500,
    title: 'Error inesperado',
    detail: 'No fue posible completar la operación.',
  },
  UNAUTHORIZED: {
    status: 401,
    title: 'Sesión requerida',
    detail: 'No fue posible validar tu sesión.',
  },
  NOT_FOUND: {
    status: 404,
    title: 'Recurso no encontrado',
    detail: 'El recurso solicitado no está disponible.',
  },
  IDEMPOTENCY_CONFLICT: {
    status: 409,
    title: 'Conflicto de operación',
    detail: 'La clave corresponde a otra operación.',
  },
  INVALID_INPUT: {
    status: 422,
    title: 'Solicitud inválida',
    detail: 'Verifica los datos proporcionados.',
  },
  INVALID_RESPONSE: {
    status: 502,
    title: 'Respuesta inválida',
    detail: 'El servicio devolvió información inválida.',
  },
  CANCELLED: {
    status: 408,
    title: 'Operación cancelada',
    detail: 'La operación fue interrumpida.',
  },
  FORBIDDEN: {
    status: 403,
    title: 'Acceso denegado',
    detail: 'No tienes permiso para realizar la operación.',
  },
  CONTACT_ALREADY_EXISTS: {
    status: 409,
    title: 'Contacto existente',
    detail: 'El contacto ya se encuentra registrado.',
  },
  SERVICE_UNAVAILABLE: {
    status: 503,
    title: 'Servicio no disponible',
    detail: 'El servicio no está disponible temporalmente.',
  },
  TRANSACTION_OUTCOME_UNKNOWN: {
    status: 503,
    title: 'Resultado pendiente de verificar',
    detail: 'Consulta el estado antes de repetir la transferencia.',
  },
  INVALID_JSON: {
    status: 400,
    title: 'JSON inválido',
    detail: 'El contenido de la solicitud no es válido.',
  },
  UNSUPPORTED_MEDIA_TYPE: {
    status: 415,
    title: 'Formato no compatible',
    detail: 'La solicitud debe utilizar application/json.',
  },
  PAYLOAD_TOO_LARGE: {
    status: 413,
    title: 'Solicitud demasiado grande',
    detail: 'El contenido excede el tamaño permitido.',
  },
  ORIGIN_NOT_ALLOWED: {
    status: 403,
    title: 'Origen no autorizado',
    detail: 'La solicitud no proviene de un origen autorizado.',
  },
};
