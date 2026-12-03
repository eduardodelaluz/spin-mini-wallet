# Certificación del Backend for Frontend

## Objetivo

Verificar el funcionamiento integrado del BFF,
los casos de uso, los repositorios y la persistencia
simulada mediante JSON Server.

## Entornos

| Servicio    | Desarrollo | Pruebas |
| ----------- | ---------- | ------- |
| Next.js     | 3000       | 3100    |
| JSON Server | 4000       | 4100    |

## Aislamiento de datos

Las pruebas utilizan una copia independiente del
fixture mocks/fixtures/db.seed.json.

Los datos utilizados durante el desarrollo no deben
modificarse durante la ejecución de las pruebas.

## Herramientas

- Vitest.
- Playwright API.
- Axios Mock Adapter.
- ESLint.
- Dependency Cruiser.
- TypeScript.
- TypeDoc.

## Comandos

- npm run project:check
- npm run test:coverage
- npm run test:integration
- npm run test:api
- npm run validate:bff

## Evidencias

| Validación       | Estado    | Evidencia |
| ---------------- | --------- | --------- |
| Integridad       | Pendiente |           |
| TypeScript       | Pendiente |           |
| ESLint           | Pendiente |           |
| Arquitectura     | Pendiente |           |
| Documentación    | Pendiente |           |
| Cobertura        | Pendiente |           |
| Integración HTTP | Pendiente |           |
| Autorización     | Pendiente |           |
| Idempotencia     | Pendiente |           |
| Auditoría        | Pendiente |           |
| Compilación      | Pendiente |           |

## Criterios de cierre

La fase no se considera acreditada hasta ejecutar
las validaciones y registrar sus resultados reales.

No deben documentarse pruebas satisfactorias sin
contar con evidencia de ejecución.
