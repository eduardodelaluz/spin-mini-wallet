import Joi from 'joi';

import type { CreateContactFormValues } from '../contracts/create-contact-form-values.interface';

/**
 * Esquema de validación para el formulario
 * de registro de destinatarios.
 *
 * @remarks
 * Tipo: `Joi.ObjectSchema<CreateContactFormValues>`.
 *
 * Acceso: público mediante exportación del módulo.
 *
 * Mutabilidad: solo lectura de la referencia.
 *
 * Valida la captura y normaliza espacios.
 *
 * Las reglas de unicidad y autorización
 * permanecen en el servidor.
 */
export const CREATE_CONTACT_FORM_SCHEMA: Joi.ObjectSchema<CreateContactFormValues> =
  Joi.object<CreateContactFormValues>({
    name: Joi.string().trim().min(2).max(100).required().messages({
      'string.base': 'El nombre debe ser un texto.',
      'string.empty': 'Ingresa el nombre del destinatario.',
      'any.required': 'Ingresa el nombre del destinatario.',
      'string.min': 'El nombre debe contener al menos 2 caracteres.',
      'string.max': 'El nombre no debe superar los 100 caracteres.',
    }),

    reference: Joi.string()
      .trim()
      .min(3)
      .max(50)
      .pattern(/^[a-zA-Z0-9-]+$/)
      .required()
      .messages({
        'string.base': 'La referencia debe ser un texto.',
        'string.empty': 'Ingresa una referencia.',
        'any.required': 'Ingresa una referencia.',
        'string.min': 'La referencia debe contener al menos 3 caracteres.',
        'string.max': 'La referencia no debe superar los 50 caracteres.',
        'string.pattern.base': 'Utiliza únicamente letras, números y guiones.',
      }),
  }).unknown(false);
