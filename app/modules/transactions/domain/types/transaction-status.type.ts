/**
 * Estados admitidos durante el ciclo de vida
 * de una transacción.
 *
 * @remarks
 * Los estados confirmado y rechazado son terminales.
 */
export type TransactionStatus = 'pending' | 'confirmed' | 'rejected';
