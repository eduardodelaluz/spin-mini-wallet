import type { LoginFormValues } from './login-form-values.interface';

/**
 * Representa una acción de autenticación consumida
 * por la capa de presentación.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * La acción finaliza correctamente cuando el BFF
 * establece la sesión del usuario.
 *
 * Las solicitudes fallidas deben rechazar la promesa
 * mediante el mecanismo de errores existente.
 *
 * @param values - Información capturada.
 * @returns Promesa que finaliza al establecer la sesión.
 */
export type LoginAction = (values: LoginFormValues) => Promise<void>;
