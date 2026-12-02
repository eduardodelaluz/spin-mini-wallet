import type { ReactElement } from 'react';

import { APPLICATION_CONFIG } from '@config/application.config';

/**
 * Renderiza la pantalla inicial de certificación.
 *
 * @remarks
 * Este componente permite verificar el funcionamiento
 * del scaffolding antes de incorporar las pantallas
 * definitivas del negocio.
 *
 * Se ejecuta como Server Component.
 *
 * @returns Elemento React con información inicial.
 */
export default function HomePage(): ReactElement {
  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <section
        aria-labelledby="application-title"
        className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 shadow-sm"
      >
        <p className="text-sm font-semibold text-primary">Web Challenge</p>

        <h1 id="application-title" className="mt-3 text-3xl font-bold text-foreground">
          {APPLICATION_CONFIG.name}
        </h1>

        <p className="mt-4 text-sm text-muted">{APPLICATION_CONFIG.description}</p>

        <p className="mt-6 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800">
          Entorno de desarrollo configurado.
        </p>
      </section>
    </main>
  );
}
