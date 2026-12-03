/**
 * Define una acción para finalizar la sesión.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * La implementación debe solicitar al servidor
 * la finalización de la sesión autenticada.
 *
 * No requiere recibir tokens ni identificadores
 * del usuario desde la capa de presentación.
 *
 * @returns Promesa que finaliza al cerrar la sesión.
 */
export type LogoutAction = () => Promise<void>;
