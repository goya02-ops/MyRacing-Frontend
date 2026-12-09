# AGENTS.md - MyRacing Frontend

React 19 + Vite 7 + TS + Tailwind 3/Tremor + TanStack Query. pnpm 12, Node 22.

Metodología, gates, roles TDD, sesiones, E2E de pagos, Sonar y skills: ver `../MyRacing-DevOps/AGENTS.md`
(carpeta hermana, fuente canónica). Roles del pipeline en `.claude/agents/` y `.opencode/agents/`
(copias generadas desde `docs/roles/` de DevOps con `scripts/generar-agentes.sh`; no se editan a mano).
Plantillas de issue y PR en `.github/`, copiadas desde DevOps. Producto y usuarios: `PRODUCT.md`.
Tablero Kanban `MyRacing`: al abrir la PR contra `develop`, la issue pasa a **In review** (flujo completo en `README.md`).

## Verificación

`pnpm lint` (`eslint . --max-warnings 0`) · `pnpm build` (`tsc -b && vite build`)
`pnpm test` (`vitest run`) · `pnpm test:coverage` (umbral 80%) · `pnpm test:e2e` (`playwright test`)
`pnpm test:coverage:report`: lcov sin umbral, para SonarCloud (job `sonar`).

Estándar: `pnpm lint && pnpm build && pnpm test`. Un archivo: `pnpm test <archivo>`.

## Env

`.env.local` (ver `.env.example`): `VITE_API_BASE_URL` + `VITE_MP_PUBLIC_KEY`.
Se lee vía `import.meta.env` (`services/apiClient.ts:1-2`).
Dos modos de dev (README de DevOps): local (`pnpm dev` acá) o todo en Docker
(`docker compose up --build` desde DevOps, que pasa `VITE_*` por env). El
Dockerfile de dev vive en DevOps: no agregar un `Dockerfile` acá.

## CI (`.github/workflows/ci.yml`)

Checks obligatorios en `develop` y `main` (branch protection): `Secrets scan (gitleaks)`, `Lint`,
`Build`, `Unit tests`, `E2E (full stack)`, `SonarCloud (análisis y Quality Gate)` y el check
`SonarCloud Code Analysis` de la app. Solo contra `main`: `Coverage` (total ≥80%) y
`Quality Gate (proyecto)`.

- Sonar se analiza desde CI (`sonar-project.properties`), no con el análisis automático: así el
  Quality Gate de código nuevo ve la cobertura en `develop`.
- Gitleaks escanea solo los commits del PR/push (el historial viejo tiene una credencial rotada).
- Secretos: el job `e2e` solo usa el de Mercado Pago (`sonar` y `quality-gate`, solo
  `SONAR_TOKEN`). La MySQL del E2E es efímera: `DB_USER` se define una vez en el env del job y
  `DB_PASSWORD`/`MYSQL_ROOT_PASSWORD` se generan al azar en el primer step (sin secret). El token del workflow es de solo lectura y no hay `pull_request_target`, así que
  los PRs desde forks no reciben secretos (y sus E2E/Sonar fallan: el equipo trabaja con ramas).
  `src/test/ci-gate.test.ts` y `ci-secrets.test.ts` controlan estas reglas.

### E2E y el backend

- **Qué backend usa**: fuera de `main`, el HEAD de `backend/develop` resuelto al correr; contra
  `main`, `BACKEND_RELEASE_SHA` del env del job. El SHA usado queda en el log (step
  `Resolve backend ref`). Un cambio del front que necesita algo nuevo del back se mergea después
  del PR del back en `develop`.
- **Release**: primero se mergea el release del backend a su `main`; después, el PR de release del
  front actualiza `BACKEND_RELEASE_SHA` al SHA que pasó el E2E en `develop`. El pin solo elige el
  backend del E2E: no cambia lo que se despliega.
- **Usuario semilla**: el E2E se loguea con el admin que el backend crea al arrancar con
  `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD` (`e2e/payment/seed.ts`); el registro público no crea
  admins. En CI el email es `admin@test.com` (env del job) y la password se genera al azar en el
  primer step (sin secret; ningún `env:` debe definirla). Si el backend cambia el seed (nombres de
  variables, rol o momento en que lo crea), el E2E se rompe: ese cambio va con traspaso al front.
  Local: exportar las mismas dos variables al backend y a Playwright.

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
- E2E full-stack con `reuseExistingServer` (`playwright.config.ts`); detalle de pagos y
  browsers en el AGENTS.md raíz. Local: frontend en `:5173` (override con `PLAYWRIGHT_BASE_URL`)
  y backend en `:3000`.
- MCP `mui` (docs oficiales de MUI): local vía `pnpm exec mcp`, binario de la devDependency
  `@mui/mcp` fijada en el lockfile (nunca `npx`). Configurado para OpenCode en `opencode.json`
  y para Claude Code en `.mcp.json`; solo requiere `pnpm install`, sin credenciales.
- MCP `mercadopago` (remoto, cuenta de **prueba**): autentica con el Access Token de test
  leído de la variable de entorno `MERCADOPAGO_ACCESS_TOKEN` del shell (no de `.env.local`,
  que solo lee Vite). Mismo server en `opencode.json` (`{env:...}`) y `.mcp.json` (`${...}`);
  el token nunca se commitea.
- `DESIGN.md`: **pendiente**. Se genera con `/impeccable init` una vez definido el diseño
  con MUI; hasta entonces el único artefacto de diseño vigente es `PRODUCT.md`.
