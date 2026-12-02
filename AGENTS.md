# Estándares específicos de Mini Wallet

## Contexto

Mini Wallet es una aplicación demostrativa financiera
construida para el challenge técnico de Spin.

## Arquitectura

Respetar los siguientes enfoques:

- DDD táctico.
- Arquitectura hexagonal.
- Vertical Slicing.
- Screaming Architecture.

## Reglas de implementación

- Utilizar TypeScript estricto.
- No introducir tipos any injustificados.
- No colocar reglas financieras exclusivamente en la UI.
- No agregar dependencias sin justificar su necesidad.
- No introducir abstracciones que no aporten valor.
- Mantener las importaciones compatibles con las capas.
- No almacenar secretos en código fuente.

## Estándares de documentación

Documentar en español mediante TSDoc o JSDoc.

Toda propiedad relevante deberá incluir:

- Tipo.
- Acceso.
- Mutabilidad.
- Propósito.
- Restricciones cuando correspondan.

Mantener los identificadores de código en inglés.

## Pruebas

Cada funcionalidad deberá relacionarse con criterios
de aceptación verificables.

No eliminar ni debilitar pruebas para conseguir
una ejecución exitosa.

No utilizar resultados aleatorios en pruebas
automatizadas.

## Uso de IA

Registrar las propuestas, correcciones y decisiones
correspondientes en AI_USAGE.md.

## Revisión de fases

Contrastar los cambios contra los requerimientos
del challenge y las decisiones arquitectónicas
antes de considerar una fase terminada.
