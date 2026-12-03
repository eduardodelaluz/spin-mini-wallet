/**
 * Representa el resultado de recuperar un recurso
 * requerido por una pantalla.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Utiliza una unión discriminada para impedir
 * combinaciones inconsistentes de estados y datos.
 *
 * @typeParam T - Tipo de información recuperada.
 */
export type ResourceState<T> =
  | {
      /**
       * Identifica una recuperación satisfactoria.
       *
       * @remarks
       * Tipo: `'success'`.
       *
       * Acceso: público por contrato.
       *
       * Mutabilidad: solo lectura (`readonly`).
       */
      readonly status: 'success';

      /**
       * Información recuperada.
       *
       * @remarks
       * Tipo: `T`.
       *
       * Acceso: público por contrato.
       *
       * Mutabilidad: solo lectura (`readonly`).
       */
      readonly data: T;
    }
  | {
      /**
       * Identifica una recuperación fallida.
       *
       * @remarks
       * Tipo: `'error'`.
       *
       * Acceso: público por contrato.
       *
       * Mutabilidad: solo lectura (`readonly`).
       */
      readonly status: 'error';
    };
