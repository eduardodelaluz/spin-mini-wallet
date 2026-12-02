# Uso de inteligencia artificial

## Herramientas utilizadas

ChatGPT.

## Actividades

| Actividad              | Participación de IA              | Revisión humana |
| ---------------------- | -------------------------------- | --------------- |
| Análisis del challenge | Identificación de requerimientos | Pendiente       |
| Plan de desarrollo     | Propuesta de fases               | Pendiente       |
| Arquitectura           | Propuesta hexagonal y modular    | Pendiente       |
| Scaffolding            | Propuesta de configuraciones     | Pendiente       |
| Documentación          | Propuesta de estándares TSDoc    | Pendiente       |

## Decisiones solicitadas por el desarrollador

- Utilizar documentación en español.
- Utilizar un lenguaje comprensible para desarrolladores
  con poca experiencia.
- Documentar propiedades, tipos y modificadores de acceso.
- Contrastar cada fase contra el documento del challenge
  y el plan de desarrollo.

## Propuestas aceptadas

Pendiente de registrar después de la revisión.

## Propuestas corregidas o rechazadas

- Se descartaron los overrides de `minimatch@11.0.8` en TypeDoc y
  `eslint-plugin-tsdoc`. Ambas auditorías devolvieron cero hallazgos
  y `npm run validate` pasó, incluidas nueve pruebas y la compilación.
  TypeDoc falló con `mini.matchOne is not a function`.
- Se retiraron ambos overrides y se conservó la configuración de las
  herramientas. TypeDoc volvió a generar la documentación, con un aviso
  sobre el remoto `origin`. La auditoría de la instalación volvió a
  reportar cinco hallazgos moderados. Queda pendiente una actualización
  compatible de las dependencias afectadas.

## Validación

El código sugerido por inteligencia artificial deberá
ser revisado, ejecutado y comprendido antes de integrarse.

## Fase 2: Dominio financiero

### Participación de IA

- Propuesta de Value Objects monetarios.
- Propuesta de Result Pattern.
- Diseño de entidades y contratos.
- Identificación de casos límite.
- Propuesta de pruebas unitarias.
- Diseño de controles de idempotencia.
- Fortalecimiento del validador documental.

### Decisiones del desarrollador

- Mantener la arquitectura definida en el proyecto.
- Documentar el código en español.
- Documentar tipos, acceso y mutabilidad.
- Contrastar cada fase con el challenge.

### Propuestas aceptadas

Pendiente de revisión e implementación.

### Correcciones realizadas

Pendiente de registrar.

### Evidencias

Pendiente de ejecutar pruebas y validaciones.
