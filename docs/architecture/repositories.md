# Repositorios y transformación de datos

## Objetivo

Separar el acceso a servicios externos de las
reglas de negocio de la aplicación.

## Contratos

Los puertos de repositorios se definen dentro
de la capa de aplicación.

Las implementaciones concretas se encuentran
dentro de infraestructura.

## DTO

Los DTO representan estructuras externas.
No deben utilizarse como entidades de dominio.

## Validación

Joi valida las respuestas externas durante
la ejecución.

Las conversiones implícitas están deshabilitadas.

Los datos desconocidos se rechazan, excepto
en proyecciones explícitas de agregados.

## Mappers

Los Mappers transforman DTO en entidades
y Value Objects.

Las invariantes del dominio se verifican
durante la construcción o reconstrucción.

## Manejo de errores

Los errores HTTP se traducen en errores
de aplicación.

Los casos de uso devuelven Result.

Un resultado vacío no representa un error
de comunicación.

## Persistencia simulada

JSON Server se utiliza exclusivamente
para demostrar el flujo funcional.

Los movimientos se almacenan dentro
del agregado Wallet.

## Limitaciones

JSON Server no proporciona garantías
transaccionales financieras.

La validación previa de contactos duplicados
no garantiza unicidad concurrente.

La consulta de movimientos recupera el agregado
completo y ordena los datos localmente.
