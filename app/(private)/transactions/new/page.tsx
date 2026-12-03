import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactElement } from 'react';
import { ArrowLeft } from 'lucide-react';

import { RecipientSelectionPreview } from '@composition/transactions/recipient-selection-preview';

/**
 * Metadatos de la página de nueva transferencia.
 *
 * @remarks
 * Tipo: `Metadata`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura de la referencia.
 *
 * Proporciona información descriptiva de la página
 * y evita su indexación por motores de búsqueda.
 */
export const metadata: Metadata = {
  title: 'Nueva transferencia',
  description: 'Selecciona un destinatario para realizar una transferencia simulada.',
  robots: {
    index: false,
    follow: false,
  },
};

/**
 * Presenta el punto de entrada de la funcionalidad
 * de nueva transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Se ejecuta como Server Component de Next.js.
 *
 * La protección de navegación se hereda del layout
 * privado, siempre que este valide la sesión.
 *
 * Delega las interacciones del usuario a componentes
 * cliente mediante la raíz de composición.
 *
 * Durante las fases 7.2 y 7.3 integra temporalmente
 * RecipientSelectionPreview para validar la consulta,
 * selección y registro de destinatarios.
 *
 * @returns Página de nueva transferencia.
 */
export default function NewTransactionPage(): ReactElement {
  return (
    <section
      aria-labelledby="new-transaction-title"
      className="mx-auto flex w-full max-w-2xl flex-col gap-6"
    >
      <header className="flex flex-col gap-4">
        <Link
          href="/home"
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-control px-2 text-sm font-medium text-primary hover:bg-primary-subtle"
        >
          <ArrowLeft aria-hidden="true" className="size-5" />
          Volver al inicio
        </Link>

        <div className="flex flex-col gap-2">
          <h1 id="new-transaction-title" className="text-2xl font-bold text-foreground sm:text-3xl">
            Nueva transferencia
          </h1>

          <p className="text-sm text-muted sm:text-base">
            Selecciona un contacto favorito o registra un nuevo destinatario para enviar dinero.
          </p>
        </div>
      </header>

      <RecipientSelectionPreview />
    </section>
  );
}
