/**
 * Identificadores de errores relacionados con
 * las reglas e invariantes del dominio.
 *
 * @remarks
 * Los códigos permanecen independientes del idioma
 * y de los códigos de estado HTTP.
 */
export type DomainErrorCode =
  | 'INVALID_MONEY'
  | 'INVALID_AMOUNT'
  | 'INSUFFICIENT_FUNDS'
  | 'RECIPIENT_REQUIRED'
  | 'INVALID_USER'
  | 'INVALID_WALLET'
  | 'INVALID_CONTACT'
  | 'INVALID_TRANSACTION'
  | 'INVALID_TRANSACTION_STATE'
  | 'CURRENCY_MISMATCH';
