# Guía de desarrollo

## Idioma

Los identificadores del código se escriben en inglés.

La documentación, comentarios, mensajes de interfaz
y descripciones de pruebas se escriben en español.

## Convenciones

- Archivos y directorios: kebab-case.
- Clases, interfaces y tipos: PascalCase.
- Funciones y métodos: camelCase.
- Constantes: UPPER_SNAKE_CASE.
- Pruebas unitarias: sufijo .test.
- Pruebas E2E: sufijo .spec.

## Documentación

Las declaraciones relevantes deberán contener
documentación TSDoc o JSDoc.

Las propiedades deberán documentar:

- Propósito.
- Tipo.
- Modificador de acceso.
- Mutabilidad.
- Restricciones cuando corresponda.

## Arquitectura

El dominio no deberá depender de frameworks,
persistencia ni componentes de interfaz.

## Git

Utilizar Conventional Commits.

Ejemplo:

feat(wallet): implementa la consulta de saldo

## Validación

Antes de finalizar una funcionalidad:

1. Validar formato.
2. Validar calidad.
3. Validar tipos.
4. Validar arquitectura.
5. Validar documentación.
6. Ejecutar pruebas.
7. Actualizar documentación técnica.
