import type { ReactElement } from 'react';

import { Spinner } from '@shared/presentation/design-system/components/spinner/spinner';
import type { ButtonContentProps } from './button-content-props.interface';

/**
 * Renderiza el contenido visual interno de un botón.
 *
 * @remarks
 * Acceso: público mediante exportación del módulo.
 *
 * Centraliza el renderizado de los iconos, el texto
 * y el indicador visual de carga.
 *
 * Durante una operación en progreso, reemplaza el
 * icono inicial por un Spinner, oculta el icono final
 * y permite mostrar un texto alternativo.
 *
 * Los iconos y el indicador de carga son decorativos
 * para evitar información redundante en lectores
 * de pantalla.
 *
 * No administra eventos, estilos del botón ni
 * reglas de interacción.
 *
 * @param props - Propiedades del contenido visual.
 * @returns Contenido visual del botón.
 */
export function ButtonContent({
  loading,
  loadingLabel,
  startIcon,
  endIcon,
  children,
}: ButtonContentProps): ReactElement {
  return (
    <>
      {loading ? <Spinner decorative size="sm" /> : <span aria-hidden="true">{startIcon}</span>}
      <span>{loading ? (loadingLabel ?? children) : children}</span>
      {!loading && <span aria-hidden="true">{endIcon}</span>}
    </>
  );
}
