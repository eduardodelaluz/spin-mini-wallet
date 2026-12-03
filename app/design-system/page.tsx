import type { ReactElement } from 'react';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';

import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { Badge } from '@shared/presentation/design-system/components/badge/badge';
import { Button } from '@shared/presentation/design-system/components/button/button';
import { Card } from '@shared/presentation/design-system/components/card/card';
import { EmptyState } from '@shared/presentation/design-system/components/empty-state/empty-state';
import { Input } from '@shared/presentation/design-system/components/input/input';
import { LoadingState } from '@shared/presentation/design-system/components/loading-state/loading-state';
import { Skeleton } from '@shared/presentation/design-system/components/skeleton/skeleton';
import { Spinner } from '@shared/presentation/design-system/components/spinner/spinner';
import { PageContainer } from '@shared/presentation/design-system/layouts/page-container/page-container';
import { formatCurrency } from '@shared/presentation/formatters/format-currency';
import { formatDate } from '@shared/presentation/formatters/format-date';

/**
 * Catálogo visual del Design System.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Disponible exclusivamente durante desarrollo.
 * No consume servicios HTTP ni información financiera
 * perteneciente a usuarios.
 *
 * @returns Catálogo visual de componentes.
 */
export default function DesignSystemPage(): ReactElement {
  if (process.env.NODE_ENV !== 'development') {
    notFound();
  }

  return (
    <PageContainer className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold">Design System</h1>

        <p className="text-muted">Catálogo de componentes de Mini Wallet.</p>
      </header>

      <Card>
        <h2 className="mb-4 text-xl font-semibold">Botones</h2>

        <div className="flex flex-wrap gap-3">
          <Button startIcon={<ArrowUpRight className="size-5" />}>Transferir</Button>
          <Button variant="secondary">Guardar</Button>
          <Button variant="outline">Cancelar</Button>
          <Button variant="ghost">Consultar</Button>
          <Button variant="danger">Eliminar</Button>
          <Button disabled>Deshabilitado</Button>
          <Button loading loadingLabel="Procesando">
            Continuar
          </Button>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-xl font-semibold">Campos de entrada</h2>

        <div className="grid gap-4 md:grid-cols-2">
          <Input
            label="Correo electrónico"
            type="email"
            placeholder="usuario@correo.com"
            autoComplete="email"
            hint="Correo asociado a tu cuenta."
          />
          <Input label="Importe" inputMode="decimal" placeholder="0.00" />
          <Input label="Destinatario" required error="El destinatario es obligatorio." />
          <Input label="Referencia" disabled defaultValue="mock-001" />
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-xl font-semibold">Etiquetas de estado</h2>

        <div className="flex flex-wrap gap-3">
          <Badge variant="success">Confirmada</Badge>
          <Badge variant="warning">Pendiente</Badge>
          <Badge variant="danger">Rechazada</Badge>
          <Badge variant="info">Información</Badge>
        </div>
      </Card>

      <Card className="space-y-3">
        <h2 className="text-xl font-semibold">Mensajes de retroalimentación</h2>

        <Alert variant="success" title="Operación satisfactoria">
          La transferencia se realizó correctamente.
        </Alert>
        <Alert variant="warning" title="Operación pendiente">
          Estamos verificando el resultado.
        </Alert>
        <Alert variant="danger" title="Fondos insuficientes">
          El importe supera el saldo disponible.
        </Alert>
        <Alert variant="info" title="Información">
          Consulta tus movimientos recientes.
        </Alert>
      </Card>

      <Card>
        <h2 className="mb-4 text-xl font-semibold">Indicadores de carga</h2>

        <div className="flex items-center gap-4 text-primary">
          <Spinner size="sm" />
          <Spinner size="md" />
          <Spinner size="lg" />
        </div>

        <LoadingState message="Consultando información..." />

        <div role="status" className="space-y-3">
          <span className="sr-only">Cargando contenido</span>

          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-16 w-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-semibold">Estado vacío</h2>

        <EmptyState
          title="Sin movimientos"
          description="Todavía no existen movimientos registrados."
          action={<Button>Nueva transacción</Button>}
        />
      </Card>

      <Card>
        <h2 className="mb-4 text-xl font-semibold">Formateadores</h2>

        <p className="text-3xl font-bold tabular-nums">{formatCurrency(500000)}</p>
        <p className="mt-2 text-sm text-muted">{formatDate('2026-01-10T18:00:00.000Z')}</p>
      </Card>
    </PageContainer>
  );
}
