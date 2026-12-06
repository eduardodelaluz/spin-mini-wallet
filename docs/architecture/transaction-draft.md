# Gestión del borrador de transferencia

## Objetivo

Administrar temporalmente la información
necesaria para construir una transferencia
simulada.

## Herramientas

- Zustand Vanilla.
- React Context.
- TypeScript.
- Vitest.
- React Testing Library.

## Arquitectura

El estado del borrador pertenece a la capa
de presentación del módulo de transacciones.

El store se construye mediante una factory
que genera instancias independientes.

TransactionDraftProvider distribuye la instancia
mediante React Context.

Los componentes consumen el estado mediante
useTransactionDraftStore y selectores.

## Gestión de estado

React Hook Form administra la captura.

TanStack Query administra los datos remotos.

Zustand administra el borrador validado
y su ciclo de vida.

El servidor conserva la autoridad sobre
las reglas de negocio y la autorización.

## Estados

- empty: no existe un borrador.
- draft: existe un borrador editable.
- submitting: existe una operación pendiente.
- uncertain: el resultado no ha sido determinado.

## Idempotencia

Cada intento lógico de transferencia dispone
de una clave de idempotencia.

La clave se conserva cuando el importe
y destinatario no cambian.

Una operación pendiente o incierta no puede
editarse ni descartarse normalmente.

El servidor debe validar la clave y asociarla
con el usuario y los datos de la operación.

## Persistencia

El borrador permanece exclusivamente
en memoria durante el flujo.

No se utiliza localStorage ni sessionStorage.

## Seguridad

El store no contiene tokens de autenticación.

El saldo disponible no se almacena en Zustand.

Los datos de contactos se recuperan mediante
TanStack Query.

Las reglas de negocio se verifican nuevamente
en el servidor antes de ejecutar una transferencia.

## Limitaciones

Una recarga completa elimina el borrador.

La recuperación de operaciones inciertas
después de una recarga requiere mecanismos
de reconciliación en el servidor.

El aislamiento entre sesiones depende también
del ciclo de vida de la aplicación y del cierre
de sesión efectivo.

## Pruebas

Las pruebas unitarias verifican:

- Creación del borrador.
- Validación monetaria.
- Transiciones de estado.
- Conservación de claves de idempotencia.
- Prevención de modificaciones inválidas.
- Aislamiento de instancias.
- Integración con React.
