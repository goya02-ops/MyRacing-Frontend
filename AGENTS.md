# AGENTS.md - MyRacing Frontend

React 19 + Vite 7 + TS + Tailwind 3/Tremor + TanStack Query. pnpm 12, Node 22.

Metodología, gates, roles TDD, sesiones, E2E de pagos, Sonar y skills: ver `../MyRacing-DevOps/AGENTS.md`
(carpeta hermana, fuente canónica). Roles del pipeline en `.claude/agents/` y `.opencode/agents/`
(copias generadas desde `docs/roles/` de DevOps con `scripts/generar-agentes.sh`; no se editan a mano).
Plantillas de issue y PR en `.github/`, copiadas desde DevOps. Producto y usuarios: `PRODUCT.md`.
Tablero Kanban `MyRacing`: al abrir la PR contra `develop`, la issue pasa a **In review** (flujo completo en `README.md`).

## Verificación

`pnpm lint` (`eslint . --max-warnings 0`) · `pnpm build` (`tsc -b && vite build`)
`pnpm test` (`vitest run`) · `pnpm test:coverage` · `pnpm test:e2e` (`playwright test`)

Estándar: `pnpm lint && pnpm build && pnpm test`. Un archivo: `pnpm test <archivo>`.

## Env

`.env.local` (ver `.env.example`): `VITE_API_BASE_URL` + `VITE_MP_PUBLIC_KEY`.
Se lee vía `import.meta.env` (`services/apiClient.ts:1-2`).
Dos modos de dev (README de DevOps): local (`pnpm dev` acá) o todo en Docker
(`docker compose up --build` desde DevOps, que pasa `VITE_*` por env). El
Dockerfile de dev vive en DevOps: no agregar un `Dockerfile` acá.

## API y estructura

- Servicios vía `fetchWithAuth` (`services/apiClient.ts`, con refresh-token); solo
  `authService.ts` usa `fetch` crudo. Validar `res.ok` (patrón `throwIfNotOk` en `apiService.ts`).
- `src/features/<Feature>/{components,hooks,pages}`; compartidos en `src/hooks/`,
  `src/services/`, `src/context/` (singular).
- No tocar `src/components/tremor/` salvo que se pida (migración MUI en curso).
- Preferir toasts para errores de UX (convención suave, sin lint que lo imponga).

## Quirks propios

- Vitest en `vite.config.ts` (happy-dom, setup `src/test/setup.ts`). Tests que lean
  el repo: `process.cwd()` + `join`, nunca `import.meta.url` (`src/test/ci-gate.test.ts`).
- E2E en CI: el backend se clona fijado por SHA (`ref:` en el job E2E de `ci.yml`).
  Si una PR del front necesita un cambio nuevo del back, esa misma PR actualiza el SHA
  al de `backend/develop` ya mergeado.
- E2E full-stack con `reuseExistingServer` (`playwright.config.ts`); detalle de pagos
  en el AGENTS.md raíz. Browsers: `pnpm exec playwright install --with-deps chromium`
  (nunca `npx`). Local: frontend en `:5173` (override con `PLAYWRIGHT_BASE_URL`) y backend en `:3000`.
- MCP `mui` (docs oficiales de MUI): local vía `pnpm exec mcp`, binario de la devDependency
  `@mui/mcp` fijada en el lockfile (nunca `npx`). Configurado para OpenCode en `opencode.json`
  y para Claude Code en `.mcp.json`; solo requiere `pnpm install`, sin credenciales.
- MCP `mercadopago` (remoto, cuenta de **prueba**): autentica con el Access Token de test
  leído de la variable de entorno `MERCADOPAGO_ACCESS_TOKEN` del shell (no de `.env.local`,
  que solo lee Vite). Mismo server en `opencode.json` (`{env:...}`) y `.mcp.json` (`${...}`);
  el token nunca se commitea.
- `DESIGN.md`: **pendiente**. Se genera con `/impeccable init` una vez definido el diseño
  con MUI; hasta entonces el único artefacto de diseño vigente es `PRODUCT.md`.
- Deploy Vercel auto a `main`.
