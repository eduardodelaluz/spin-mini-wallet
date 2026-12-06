/**
 * Define los estados permitidos durante
 * el ciclo de vida de un borrador.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * - empty: no existe un borrador.
 * - draft: existe un borrador editable.
 * - submitting: existe una operación pendiente.
 * - uncertain: el resultado no ha sido determinado.
 */
export type TransactionDraftStatus = 'empty' | 'draft' | 'submitting' | 'uncertain';
