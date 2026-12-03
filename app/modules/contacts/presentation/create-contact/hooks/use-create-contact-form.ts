'use client';

import { useRef, type SubmitEvent, type RefObject } from 'react';
import { useForm, type UseFormReturn } from 'react-hook-form';
import { joiResolver } from '@hookform/resolvers/joi';

import type { ContactSummary } from '@modules/contacts/application/contracts/contact-summary.interface';
import type { ContactsGateway } from '@modules/contacts/application/ports/contacts-gateway.interface';
import type { CreateContactFormValues } from '../contracts/create-contact-form-values.interface';
import type { CreateContactFormController } from '../contracts/create-contact-form-controller.interface';
import { CREATE_CONTACT_DEFAULT_VALUES } from '../constants/create-contact-default-values.constant';
import { CREATE_CONTACT_FORM_SCHEMA } from '../schemas/create-contact-form.schema';
import { useCreateContact } from './use-create-contact';
import type { UseMutationResult } from '@tanstack/react-query';
import type { RegisterContactInput } from '@modules/contacts/application/contracts/register-contact-input.interface';

/**
 * Administra la captura y el registro
 * de nuevos destinatarios.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Integra React Hook Form, Joi y TanStack Query.
 *
 * Utiliza una referencia mutable para evitar
 * solicitudes simultáneas dentro del formulario.
 *
 * @param gateway - Puerto de contactos.
 * @param onCreated - Notificación de registro exitoso.
 * @returns Controlador del formulario.
 */
export function useCreateContactForm(
  gateway: ContactsGateway,

  onCreated: (contact: ContactSummary) => void
): CreateContactFormController {
  const submissionLock: RefObject<boolean> = useRef(false);
  const mutation: UseMutationResult<ContactSummary, Error, RegisterContactInput> =
    useCreateContact(gateway);
  const form: UseFormReturn<CreateContactFormValues, unknown, CreateContactFormValues> =
    useForm<CreateContactFormValues>({
      resolver: joiResolver(CREATE_CONTACT_FORM_SCHEMA),
      defaultValues: CREATE_CONTACT_DEFAULT_VALUES,
      mode: 'onBlur',
      reValidateMode: 'onChange',
    });

  /**
   * Ejecuta el registro de un contacto válido.
   *
   * @param values - Valores validados.
   * @returns Promesa de finalización.
   */
  async function submit(values: CreateContactFormValues): Promise<void> {
    if (submissionLock.current) {
      return;
    }

    submissionLock.current = true;

    try {
      const contact: ContactSummary = await mutation.mutateAsync({
        name: values.name,
        reference: values.reference,
        favorite: true,
      });

      form.reset(CREATE_CONTACT_DEFAULT_VALUES);

      mutation.reset();

      onCreated(contact);
    } catch {
      // La mutación conserva el error para
      // que pueda presentarse al usuario.
    } finally {
      submissionLock.current = false;
    }
  }

  /**
   * Procesa el evento de envío del formulario.
   *
   * @param event - Evento de formulario.
   */
  function onSubmit(event: SubmitEvent<HTMLFormElement>): void {
    void form.handleSubmit(submit)(event);
  }

  return {
    form,
    isPending: mutation.isPending || form.formState.isSubmitting,
    hasError: mutation.isError,
    onSubmit,
  };
}
