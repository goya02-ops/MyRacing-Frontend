# CLAUDE.md - MyRacing Frontend

La fuente de verdad para agentes es `AGENTS.md` (compartido con OpenCode).
Este archivo solo lo importa y agrega lo propio de Claude Code; si algo
cambia, actualizar `AGENTS.md`, no duplicarlo acá.

@AGENTS.md

## Contexto adicional

- Metodología (TDD tester → programador → juez, gates de `develop`/`main`,
  Sonar, ramas por issue) está en el `AGENTS.md` del repo **MyRacing-DevOps**.
  Si el frontend está clonado dentro de esa carpeta, se importa acá:

@../AGENTS.md

- Si no está disponible (clon suelto del frontend), lo mínimo a respetar:
  rama por issue `feature/<id-tema>` → PR a `develop`; commits atómicos
  convencionales (`feat:`/`fix:`/`refactor:`/`test:`/`chore:`); test en rojo
  primero; nunca pushear directo a `develop` ni `main`.
- Los subagentes de OpenCode (`.opencode/agents/{tester,programador,juez}.md`)
  describen los roles del pipeline TDD; aplican igual con Claude.
- Producto y usuarios: `PRODUCT.md`. Skills vendoreadas: `.agents/skills/`.
- `.agents/AGENTS.md` está deprecado (redirige al raíz); no agregar contenido.
