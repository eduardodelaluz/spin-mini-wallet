import type { ReactNode } from 'react';

/**
 * Define las dependencias necesarias para presentar
 * el formulario de nueva transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 */
export interface NewTransactionFormProps {
  /**
   * Saldo disponible expresado en centavos.
   *
   * @remarks
   * Tipo: `number`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   */
  readonly balanceInCents: number;

  /**
   * Convierte el importe capturado a centavos.
   *
   * @remarks
   * Tipo: `(amount: string) => number | null`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   *
   * Devuelve null cuando el formato no es válido.
   */
  readonly parseAmount: (amount: string) => number | null;

  /**
   * Construye el selector de destinatarios.
   *
   * @remarks
   * Tipo: `(recipientId: string, onSelect: (recipientId: string) => void) => ReactNode`.
   *
   * Acceso: público por contrato.
   *
   * Mutabilidad: solo lectura (`readonly`).
   *
   * Permite integrar el componente de contactos
   * sin conocer su infraestructura.
   */
  readonly renderRecipientSelector: (
    recipientId: string,
    onSelect: (recipientId: string) => void
  ) => ReactNode;
}
