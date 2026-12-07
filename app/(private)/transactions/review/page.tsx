import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { TransactionReviewPreview } from '@modules/transactions/presentation/new-transaction/components/transaction-review-preview/transaction-review-preview';

/**
 * Metadatos de la página de revisión.
 *
 * @remarks
 * Tipo: `Metadata`.
 *
 * Acceso: público mediante exportación del módulo.
 */
export const metadata: Metadata = {
  title: 'Revisar transferencia',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Presenta la revisión preliminar
 * de una transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * @returns Página de revisión.
 */
export default function TransactionReviewPage(): ReactElement {
  return (
    <section className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <h1 className="text-2xl font-bold">Revisa tu transferencia</h1>

      <TransactionReviewPreview />
    </section>
  );
}
