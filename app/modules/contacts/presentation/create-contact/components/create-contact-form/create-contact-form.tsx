'use client';

import type { ReactElement } from 'react';

import { Button } from '@shared/presentation/design-system/components/button/button';
import { Input } from '@shared/presentation/design-system/components/input/input';
import { Alert } from '@shared/presentation/design-system/components/alert/alert';
import { useCreateContactForm } from '../../hooks/use-create-contact-form';
import type { CreateContactFormProps } from './create-contact-form-props.interface';

/**
 * Presenta el formulario de registro
 * de nuevos destinatarios.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Delega la validación y comunicación
 * al controlador del formulario.
 *
 * @param props - Propiedades del componente.
 * @returns Formulario de registro.
 */
export function CreateContactForm({
  gateway,
  onCreated,
  onCancel,
}: CreateContactFormProps): ReactElement {
  const { form, isPending, hasError, onSubmit } = useCreateContactForm(gateway, onCreated);

  const {
    register,
    formState: { errors },
  } = form;

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-5" aria-busy={isPending}>
      <h2 className="text-xl font-semibold text-foreground">Nuevo contacto</h2>

      <Input
        {...register('name')}
        label="Nombre del destinatario"
        autoComplete="off"
        maxLength={100}
        required
        readOnly={isPending}
        error={errors.name?.message ?? ''}
      />

      <Input
        {...register('reference')}
        label="Referencia de cuenta simulada"
        hint="Ejemplo: mock-005"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        maxLength={50}
        required
        readOnly={isPending}
        error={errors.reference?.message ?? ''}
      />

      {hasError && (
        <Alert variant="danger" title="No fue posible registrar el contacto">
          Verifica la información y tus contactos existentes antes de volver a intentarlo.
        </Alert>
      )}

      <Button type="submit" fullWidth loading={isPending} loadingLabel="Guardando contacto...">
        Guardar contacto
      </Button>

      <Button type="button" variant="outline" fullWidth disabled={isPending} onClick={onCancel}>
        Cancelar
      </Button>
    </form>
  );
}
