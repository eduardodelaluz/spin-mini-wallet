# Formulario de nueva transferencia

## Objetivo

Permitir que el usuario capture un importe,
seleccione un destinatario y prepare una
transferencia simulada.

## Arquitectura

La funcionalidad pertenece a la capa de
presentación del módulo transactions.

La página de Next.js recupera el saldo
del usuario autenticado desde el servidor.

La raíz de composición integra las
dependencias cliente.

El formulario delega la coordinación
del estado a useNewTransactionForm.

## Gestión del estado

React Hook Form administra los campos
durante la captura.

Joi valida el formato de entrada.

TanStack Query administra los contactos
recuperados desde el BFF.

Zustand conserva el borrador validado
durante la navegación.

## Reglas de negocio

El importe debe ser mayor que cero.

El importe no puede superar el saldo
disponible.

El destinatario es obligatorio.

Las reglas se verifican mediante
los objetos de valor y TransactionPolicy.

El servidor debe volver a verificar
las reglas antes de ejecutar el débito.

## Representación monetaria

El importe se captura como texto.

Después de validar su formato se convierte
a centavos enteros.

El borrador no almacena valores monetarios
en punto flotante.

## Composición

El selector de contactos se integra
mediante una propiedad de renderizado.

Los formularios de transferencia y
registro de contactos son independientes.

El botón Continuar se asocia al formulario
mediante el atributo HTML form.

## Navegación

La captura válida genera un borrador
y navega hacia la revisión.

Al regresar desde revisión se recuperan
los valores del borrador.

Una recarga completa elimina el estado
almacenado exclusivamente en memoria.

## Seguridad

La sesión se verifica desde el servidor.

El saldo presentado es informativo.

El formulario no ejecuta transferencias.

No se almacenan tokens ni información
financiera en almacenamiento persistente.

## Limitaciones

La [pantalla de revisión](transaction-review.md) presenta el resumen del borrador.

La confirmación y reconciliación de
operaciones se implementarán en la fase 8.

El saldo puede cambiar entre captura
y confirmación.

## Certificación

Ejecutar:

npm run typecheck
npm run lint
npm run docs:check
npm run architecture:check
npm run test:coverage
npm run build
