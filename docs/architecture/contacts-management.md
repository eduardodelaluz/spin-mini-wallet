# Administración de contactos

## Objetivo

Permitir la consulta, selección y registro
de destinatarios para transferencias simuladas.

## Arquitectura

El módulo de contactos utiliza arquitectura
hexagonal y separación de responsabilidades.

ContactRepository representa el acceso a
entidades de dominio desde el servidor.

ContactsGateway representa las operaciones
disponibles para los consumidores del BFF.

HttpContactsGateway implementa el puerto
utilizando la infraestructura HTTP existente.

## Gestión de estado

TanStack Query administra las consultas,
la caché y las mutaciones de contactos.

React Hook Form administra los valores
editables del formulario.

Joi valida la estructura de las capturas
y las respuestas HTTP.

React useState administra estados visuales
locales, como mostrar el formulario de registro.

## Actualización de caché

Los contactos se incorporan a la caché
después de una respuesta exitosa del servidor.

No se utilizan actualizaciones optimistas.

Después del registro se invalida la consulta
para reconciliar los datos con el servidor.

## Seguridad

El identificador del propietario se obtiene
desde la sesión autenticada.

El navegador no puede establecer userId.

Las operaciones de escritura no realizan
reintentos automáticos.

El formulario evita envíos simultáneos.

La caché debe eliminarse al cambiar de sesión.

No se utilizan datos bancarios reales.

## Accesibilidad

La selección de destinatarios utiliza
controles radio nativos.

Los formularios incluyen etiquetas,
mensajes de error y estados pendientes.

## Limitaciones

Los contactos se almacenan en JSON Server.

La persistencia simulada no ofrece garantías
transaccionales equivalentes a una base de
datos productiva.

La recuperación de operaciones de registro
con resultado incierto requiere consultar
nuevamente el catálogo de contactos.
