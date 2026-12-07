'use client';

import { useId, type ReactElement } from 'react';
import { ArrowRight } from 'lucide-react';

import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { Button } from '@shared/presentation/design-system/components/button/button';
import { Card } from '@shared/presentation/design-system/components/card/card';
import { Input } from '@shared/presentation/design-system/components/input/input';
import { formatCurrency } from '@shared/presentation/formatters/format-currency';
import type { NewTransactionFormProps } from '../../contracts/new-transaction-form-props.interface';
import { useNewTransactionForm } from '../../hooks/use-new-transaction-form';
import type { NewTransactionFormController } from '../../contracts/new-transaction-form-controller.interface';

/**
 * Presenta el formulario de captura de
 * una nueva transferencia.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Delega la coordinación del estado al hook.
 *
 * Mantiene separado el formulario monetario
 * del formulario de registro de contactos.
 *
 * @param props - Dependencias del formulario.
 * @returns Interfaz de nueva transferencia.
 */
export function NewTransactionForm({
  balanceInCents,
  parseAmount,
  renderRecipientSelector,
}: NewTransactionFormProps): ReactElement {
  const formId = useId();
  const controller: NewTransactionFormController = useNewTransactionForm(
    balanceInCents,
    parseAmount
  );

  const {
    form,
    recipientId,
    remainingBalanceInCents,
    isLocked,
    onSubmit,
    selectRecipient,
    cancel,
  } = controller;

  const { errors, isSubmitting } = form.formState;

  if (isLocked) {
    return (
      <Alert variant="warning" title="Transferencia pendiente">
        Existe una operación que debe resolverse antes de iniciar otra transferencia.
      </Alert>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card className="border-primary bg-primary text-primary-foreground">
        <p className="text-sm">Saldo disponible</p>

        <p className="mt-2 text-3xl font-bold">{formatCurrency(balanceInCents, 'MXN')}</p>

        <p className="mt-1 text-sm">Pesos mexicanos · MXN</p>
      </Card>

      <Card>
        <form id={formId} noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold">¿Cuánto deseas enviar?</h2>

          <Input
            {...form.register('amount')}
            label="Importe en pesos mexicanos"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            maxLength={17}
            required
            error={errors.amount?.message ?? ''}
          />

          <input type="hidden" {...form.register('recipientId')} />

          {remainingBalanceInCents !== null && (
            <p className="text-sm text-muted">
              Saldo restante estimado: {formatCurrency(remainingBalanceInCents, 'MXN')}
            </p>
          )}
        </form>
      </Card>

      <section aria-label="Selección de destinatario" className="flex flex-col gap-3">
        {renderRecipientSelector(recipientId, selectRecipient)}

        {errors.recipientId?.message && (
          <p role="alert" className="text-sm text-danger">
            {errors.recipientId.message}
          </p>
        )}
      </section>

      {errors.root?.business?.message && (
        <Alert variant="danger" title="Verifica tu transferencia">
          {errors.root.business.message}
        </Alert>
      )}

      <div className="flex flex-col gap-3">
        <Button
          form={formId}
          type="submit"
          fullWidth
          loading={isSubmitting}
          loadingLabel="Validando..."
          endIcon={<ArrowRight aria-hidden="true" className="size-5" />}
        >
          Continuar
        </Button>

        <Button type="button" variant="ghost" fullWidth onClick={cancel}>
          Cancelar transferencia
        </Button>
      </div>
    </div>
  );
}
