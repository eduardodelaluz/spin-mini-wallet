import type { TransactionReceipt } from '../../confirm-transaction/contracts/transaction-receipt.interface';

/**
 * Representa el estado verificable de una operación.
 *
 * @remarks
 * La ausencia de un registro no demuestra
 * que la transferencia haya sido rechazada.
 */
export type OperationStatus =
  | Readonly<{
      /**
       * Estado confirmado.
       *
       * @remarks
       * - Tipo: `'confirmed'`.
       * - Acceso: público por contrato.
       * - Mutabilidad: solo lectura mediante Readonly.
       */
      readonly status: 'confirmed';

      /**
       * Comprobante de la operación.
       *
       * @remarks
       * - Tipo: `TransactionReceipt`.
       * - Acceso: público por contrato.
       * - Mutabilidad: solo lectura.
       */
      readonly receipt: TransactionReceipt;
    }>
  | Readonly<{
      /**
       * Estado no verificable.
       *
       * @remarks
       * - Tipo: `'unknown'`.
       * - Acceso: público por contrato.
       * - Mutabilidad: solo lectura.
       */
      readonly status: 'unknown';
    }>;
