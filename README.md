# Spin Mini Wallet

Aplicación web demostrativa de una cartera financiera
digital, desarrollada como parte del challenge técnico
de Spin.

## Objetivo

Implementar un flujo simulado de envío de dinero,
considerando calidad de código, mantenibilidad,
seguridad y experiencia de usuario.

## Tecnologías

- Next.js
- React
- TypeScript
- Tailwind CSS
- Vitest
- Playwright
- ESLint
- Prettier
- TypeDoc

## Requisitos

- Node.js 24 LTS.
- npm compatible.
- Git.

## Instalación

```bash
nvm use
npm ci
```

Si utilizas otro administrador de versiones de Node.js,
selecciona una versión compatible de Node.js 24.

## Desarrollo

```bash
npm run dev
```

La aplicación ejecuta dos servicios:

- Next.js: puerto 3000 (http://localhost:3000).
- JSON Server: puerto 4000 (http://localhost:4000).

## Restablecer datos

Detener los servicios y ejecutar:

```bash
npm run mock:reset -- --confirm
```

## Validaciones

```bash
npm run validate
```

## Pruebas E2E

```bash
npx playwright install chromium
npm run test:e2e
```

## Documentación técnica

```bash
npm run docs:generate
```

## Compilación

```bash
npm run build
```

## Ejecutar compilación local

```bash
npm run start:local
```

La documentación se genera en `docs/api`.

## Arquitectura

El proyecto utiliza DDD táctico, arquitectura hexagonal,
Vertical Slicing y Screaming Architecture.

Las reglas del negocio deberán permanecer independientes
de React, Next.js y los mecanismos de persistencia.

## Estado actual

Fase 1: configuración inicial del proyecto.

## Limitaciones conocidas

- No existe autenticación financiera real.
- Los servicios financieros serán simulados.
- Las funcionalidades del negocio se encuentran pendientes.
- Los controles de seguridad se incorporarán progresivamente.
- JSON Server se utiliza exclusivamente como proveedor de datos simulados.
- No representa una infraestructura bancaria ni ofrece garantías transaccionales distribuidas.

## Tiempo real invertido

Pendiente de actualizar conforme al registro de trabajo.

## Documentación complementaria

- DECISIONS.md
- AI_USAGE.md
- CONTRIBUTING.md
- AGENTS.md
