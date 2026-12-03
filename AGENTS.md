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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
