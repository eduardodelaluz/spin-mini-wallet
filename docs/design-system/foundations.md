# Foundations

## Design Tokens

Los Design Tokens centralizan las decisiones
visuales de la aplicación.

Se encuentran en:
shared/presentation/design-system/foundations/tokens.css

## Convención de nombres

--ds-{categoria}-{proposito}-{estado}

## Categorías

- Colores de identidad.
- Colores semánticos.
- Superficies.
- Tipografía.
- Bordes.
- Elevaciones.
- Movimiento.
- Dimensiones accesibles.

## Integración con Tailwind

El archivo app/globals.css establece la relación
entre los Design Tokens y las utilidades de Tailwind
mediante la directiva @theme inline.

Los componentes deben utilizar clases semánticas
en lugar de valores visuales arbitrarios.

## Accesibilidad

Los componentes deben:

- Mantener un contraste adecuado.
- Permitir navegación mediante teclado.
- Comunicar estados mediante texto.
- Respetar la preferencia de movimiento reducido.
- Mantener indicadores visibles de foco.

## Limitaciones

La versión inicial utiliza un tema claro.

No se implementa un motor de temas dinámicos
ni personalización de identidad por organización.
