# AGENTS.md - MyRacing Frontend

React 19 + Vite 7 + TS + Tailwind 3/Tremor + TanStack Query. pnpm 12, Node 22.

Producto y usuarios: `PRODUCT.md`. Contrato de la API (copia del backend): `docs/contrato/openapi.yaml`.
Roles del pipeline en `.claude/agents/` (Claude Code) y `.opencode/agents/` (OpenCode): el cuerpo
tiene que ser el mismo en los dos (`src/test/agent-roles.test.ts`). Skills en `.agents/skills/`.
Plantillas de issue y PR en `.github/`.
Tablero Kanban `MyRacing`: al abrir la PR contra `develop`, la issue pasa a **In review** (flujo completo en `README.md`).

## Metodología

### TDD y roles
- Test en rojo → código mínimo en verde → refactor → todo verde. En código existente, tests de caracterización primero.
- tester: escribe primero el test que falla y verifica ejecutando, no afirmando.
- programador: código mínimo para pasar a verde, refactor y commits atómicos.
- juez: solo lectura. Veredicto APROBADO o CAMBIOS con archivo:línea. La legibilidad es criterio de veto.
- Los subagentes no pushean ni abren PRs.

### Qué se testea
- Sí: lógica, validaciones, hooks, servicios, permisos y rutas protegidas, y cada bug corregido (el test reproduce el bug antes del fix).
- No: configuración, variables de entorno, cableado ni infraestructura (CI, Docker). No se escriben tests de relleno para subir la cobertura: esos archivos están fuera del cálculo (`sonar.coverage.exclusions` y `coverage.exclude` de `vite.config.ts`, con la misma lista). Los tests de CI que ya existen (`ci-gate.test.ts`, `ci-secrets.test.ts`) se mantienen.
- E2E (Playwright) solo para los flujos críticos y los casos más comunes, no uno por issue.
- El nivel Sin pipeline no agrega tests.
- Cobertura total ≥80% solo en el release `develop` → `main`. En `develop`, Sonar mide la cobertura del código nuevo del PR.

### Niveles de proceso
- Completo (lógica de negocio, pagos, auth, contrato): tester → programador → tester → juez. Máximo 3 rondas de juez; después se escala a una persona.
- Ligero (CRUD, validaciones, UI con tests existentes): tester → programador, con gates verdes antes del PR.
- Sin pipeline (docs, configuración, CI, dependencias): cambio directo con gates verdes.
- El nivel se indica en el issue y en la descripción del PR.

### Ramas y commits
- feature/<id>-<tema> para issues, chore/<tema> para el resto, siempre desde develop.
- Commits atómicos y convencionales (feat:, fix:, test:, refactor:, chore:), en español.
- Prohibido referenciar issues en código, comentarios o nombres de tests: solo en commits, PRs e issues.

### PRs y merge
- Los agentes pueden pushear solo a su rama. Abren el PR como draft y lo pasan a listo cuando los checks están en verde, siempre con confirmación de una persona.
- develop: sin aprobaciones, alcanza con los checks en verde. main (releases): 2 aprobaciones de integrantes distintos del autor.
- El merge lo hace una persona con el botón. Sin auto-merge. Ningún agente mergea.
- Si un check obligatorio falla, no se mergea.

### Permisos de los agentes
- Sin confirmación: leer, correr tests, lint, build y el stack de dev, commitear y pushear a su rama.
- Con confirmación de una persona: abrir PR, push a develop o main, force push, borrar ramas, dependencias nuevas, cambios en CI, .github o Docker, escrituras en Railway o Vercel, leer o escribir .env.
- Nunca escribir credenciales en archivos versionados ni en el chat.

### Definición de terminado
PR mergeado con checks verdes, rama borrada, worktree eliminado si se usó, contrato actualizado si cambió, issue cerrada en el Kanban.

## Verificación

`pnpm lint` (`eslint . --max-warnings 0`) · `pnpm build` (`tsc -b && vite build`)
`pnpm test` (`vitest run`) · `pnpm test:coverage` (umbral 80%) · `pnpm test:e2e` (`playwright test`)
`pnpm test:coverage:report`: lcov sin umbral, para SonarCloud (job `sonar`).

Estándar: `pnpm lint && pnpm build && pnpm test`. Un archivo: `pnpm test <archivo>`.

## Env

`.env.local` (ver `.env.example`): `VITE_API_BASE_URL` + `VITE_MP_PUBLIC_KEY`.
Se lee vía `import.meta.env` (`services/apiClient.ts:1-2`).
Desarrollo: `pnpm install` y `pnpm dev` (`:5173`), con el backend corriendo en `:3000`.
No agregar un `Dockerfile` acá: el entorno Docker se mantiene fuera de este repo.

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
  primer step (sin secret; ningún `env:` debe definirla). Es un usuario de la app, distinto del
  usuario de MySQL (`DB_USER`=`adminMyRacing`). Si el backend cambia el seed (nombres de variables,
  rol o momento en que lo crea), el E2E se rompe: ese cambio llega como una issue del front
  bloqueada por la del backend. Local: exportar las mismas dos variables al backend y a Playwright.

## API y estructura

- Servicios vía `fetchWithAuth` (`services/apiClient.ts`, con refresh-token); solo
  `authService.ts` usa `fetch` crudo. Validar `res.ok` (patrón `throwIfNotOk` en `apiService.ts`).
- `src/features/<Feature>/{components,hooks,pages}`; compartidos en `src/hooks/`,
  `src/services/`, `src/context/` (singular).
- No tocar `src/components/tremor/` salvo que se pida (migración MUI en curso).
- Preferir toasts para errores de UX (convención suave, sin lint que lo imponga).
- Contraseñas: 8 caracteres como mínimo (registro, alta y edición de usuarios, y reset).
- `docs/contrato/openapi.yaml` es una copia exacta del contrato del backend (`MyRacing-Backend`,
  rama `develop`, misma ruta), que es la fuente de verdad de la API. No se edita a mano: un cambio
  de contrato va primero en el backend y después se copia acá. Sus rutas incluyen `/api`, que en
  este repo ya viene en `VITE_API_BASE_URL`.

## Quirks propios

- Vitest en `vite.config.ts` (happy-dom, setup `src/test/setup.ts`). Tests que lean
  el repo: `process.cwd()` + `join`, nunca `import.meta.url` (`src/test/ci-gate.test.ts`).
- E2E full-stack con `reuseExistingServer` (`playwright.config.ts`). Local: frontend en `:5173`
  (override con `PLAYWRIGHT_BASE_URL`) y backend en `:3000`. Browsers:
  `pnpm exec playwright install --with-deps chromium`.
- E2E de pagos contra el sandbox real de Mercado Pago, sin mocks de red y con DB efímera:
  seed con login primero (el registro tiene rate limit por IP), emails `@test.com` (MP rechaza
  otros como `payer.email`), no tipear en los iframes de MP y usar `test.setTimeout()`
  (Playwright ignora la opción `timeout` de `test()`).
- Reglas de Sonar para workflows y scripts: nunca `npx` (usar `pnpm exec` con el binario del
  lockfile) y secrets solo en `env:`, nunca expandidos en `run:`.
- MCP `mui` (docs oficiales de MUI): local vía `pnpm exec mcp`, binario de la devDependency
  `@mui/mcp` fijada en el lockfile (nunca `npx`). Configurado para OpenCode en `opencode.json`
  y para Claude Code en `.mcp.json`; solo requiere `pnpm install`, sin credenciales.
- MCP `mercadopago` (remoto, cuenta de **prueba**): autentica con el Access Token de test
  leído de la variable de entorno `MERCADOPAGO_ACCESS_TOKEN` del shell (no de `.env.local`,
  que solo lee Vite). Mismo server en `opencode.json` (`{env:...}`) y `.mcp.json` (`${...}`);
  el token nunca se commitea.
- Los MCP se declaran iguales en `.mcp.json` y en `opencode.json` (bajo `mcp.servers`).
- `DESIGN.md`: **pendiente**. Se genera con `/impeccable init` una vez definido el diseño
  con MUI; hasta entonces el único artefacto de diseño vigente es `PRODUCT.md`.
