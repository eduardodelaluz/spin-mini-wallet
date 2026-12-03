# Design System de Mini Wallet

## Objetivo

Proporcionar componentes reutilizables, accesibles
y visualmente consistentes para la aplicación.

## Arquitectura

El Design System pertenece a la capa de presentación
compartida.

No contiene reglas financieras, repositorios,
casos de uso ni mecanismos de autenticación.

## Herramientas

- React.
- TypeScript.
- Tailwind CSS 4.
- Class Variance Authority.
- clsx.
- tailwind-merge.
- Lucide React.

## Componentes

| Componente   | Responsabilidad          |
| ------------ | ------------------------ |
| Button       | Acciones del usuario     |
| Card         | Superficies de contenido |
| Badge        | Estados semánticos       |
| Input        | Captura de información   |
| Alert        | Retroalimentación        |
| Spinner      | Indicador de progreso    |
| Skeleton     | Marcador visual de carga |
| EmptyState   | Ausencia de información  |
| LoadingState | Estado de carga          |

## Catálogo visual

Ejecutar:

```bash
npm run dev:web
```

Abrir:
http://localhost:3000/design-system

El catálogo está disponible exclusivamente
durante desarrollo.

## Pruebas

```bash
npm run test:unit
npm run test:design-system
```

## Convenciones

- Documentación en español.
- Identificadores de código en inglés.
- Contratos independientes.
- Componentes funcionales.
- Importaciones mediante alias.
- Design Tokens semánticos.
- Accesibilidad desde el diseño.
