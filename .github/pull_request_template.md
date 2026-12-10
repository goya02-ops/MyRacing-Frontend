<!--
Abrí el PR como draft. Pasalo a "Ready for review" cuando el checklist esté
completo y los checks en verde. Nunca incluyas credenciales ni valores de un .env.
-->

## Issue

Closes #<número> <!-- Sin issue (chore/docs/setup): explicá el motivo en una línea. -->

## Nivel de proceso

<!-- Completo | Ligero | Sin pipeline (ver "Niveles de proceso" en AGENTS.md) -->

## Qué cambia

-

## Cómo se verificó

<!-- Pegá la salida de los comandos (resumen de lint, build y tests), no una afirmación. -->

```text

```

## Contrato de la API

<!-- "No cambia", o qué rutas cambian en docs/contrato/openapi.yaml (copia del backend, traída de su `develop` en este PR). -->

## Checklist

- [ ] La rama sale de `develop` y el PR apunta ahí.
- [ ] Commits atómicos con prefijo convencional (`feat:`, `fix:`, `test:`, `refactor:`, `chore:`, `docs:`).
- [ ] Gates en verde localmente (`pnpm lint && pnpm build && pnpm test`; `pnpm test:e2e` si toca un flujo crítico).
- [ ] Tests que cubren el cambio (niveles completo y ligero) y veredicto APROBADO del `juez` (nivel completo).
- [ ] Copia del contrato actualizada desde el backend en este PR, si el cambio la toca.
- [ ] Sin credenciales, tokens ni valores de `.env` en el diff.
