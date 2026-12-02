# MyRacing Frontend Skills

Skills de agentes para este proyecto React/Vite/Tailwind. Todas viven
**vendoreadas** en `.agents/skills/` (commiteadas): cualquier integrante las usa
sin instalar nada, con OpenCode o con Claude Code.

## Skills vendoreadas

| Skill | Fuente oficial | Versión | Uso |
| ----- | -------------- | ------- | --- |
| `impeccable` | `pbakaus/impeccable` | engine `0.1.14` (`scripts/VERSION`) | Diseñar, criticar, pulir y auditar UI (`shape`, `critique`, `audit`, `polish`, `document`, ...) |
| `react-best-practices` | `vercel-labs/agent-skills` | `1.0.0` (`metadata.json`) | Patrones y performance de React |
| `composition-patterns` | `vercel-labs/agent-skills` | `1.0.0` (`metadata.json`) | Composición de componentes, evitar prop drilling |
| `playwright-best-practices` | `currents-dev/playwright-best-practices-skill` | sin versión publicada | Tests E2E con Playwright |
| `tdd` | `mattpocock/skills` | sin versión publicada | Ciclo rojo → verde → refactor |
| `security-audit` | `cloudflare/security-audit-skill` | sin versión publicada | Revisión de seguridad |
| `find-skills` | `vercel-labs/skills` | sin versión publicada | Buscar skills nuevas |

La versión que vale es el contenido commiteado: `skills-lock.json` guarda el
`computedHash` de cada carpeta, así que cualquier cambio en una skill se ve en
el diff del lock.

### Notas

- **Impeccable** corre con su launcher (`scripts/impeccable`): descarga una
  vez un binario fijado a `scripts/VERSION` desde los releases de GitHub y lo
  verifica con sha256. No usa Node, `npx` ni `pnpm dlx`. Telemetría apagada
  con `"telemetry": false` en `.impeccable/config.json`.
- Este proyecto usa **Vitest** (no Jest).

## Agregar o actualizar una skill

**Nunca** `npx skills add` ni `pnpm dlx` (Sonar S6505/S8543: instalan
on-demand sin versión fijada). El procedimiento es:

1. Bajar la skill **una sola vez** desde su repo oficial, fijando un tag o un
   commit SHA:

   ```bash
   git clone --depth 1 --branch <tag> https://github.com/<owner>/<repo>.git /tmp/skill-src
   # sin tags: git clone https://github.com/<owner>/<repo>.git /tmp/skill-src
   #           git -C /tmp/skill-src checkout <sha>
   ```

2. Revisar el contenido (scripts incluidos) y copiar solo la carpeta de la
   skill a `.agents/skills/<nombre>/`.

3. Registrarla en `skills-lock.json` con `source`, `sourceType: "github"`,
   `skillPath` (si la skill no está en la raíz del repo) y `computedHash`:

   ```bash
   node -e '
   const {createHash}=require("node:crypto"),fs=require("node:fs"),path=require("node:path");
   const root=process.argv[1],files=[];
   const walk=d=>{for(const e of fs.readdirSync(d,{withFileTypes:true})){
     if(e.name===".git"||e.name==="node_modules")continue;
     const p=path.join(d,e.name);e.isDirectory()?walk(p):files.push(p);}};
   walk(root);
   const h=createHash("sha256");
   files.map(f=>[path.relative(root,f).split(path.sep).join("/"),f])
     .sort((a,b)=>a[0].localeCompare(b[0]))
     .forEach(([r,f])=>{h.update(r);h.update(fs.readFileSync(f));});
   console.log(h.digest("hex"));' .agents/skills/<nombre>
   ```

   Es el mismo hash que calcula la CLI `skills` de Vercel, así que el lock
   sigue siendo compatible con esa herramienta.

4. Commit `chore:` en una rama propia y PR contra `develop`.

## Candidatas (no vendoreadas)

Evaluadas pero no incorporadas. Si alguna hace falta, se agrega con el
procedimiento de arriba.

| Skill | Uso |
| ----- | --- |
| `wshobson/agents@tailwind-design-system` | Tokens y patrones de Tailwind |
| `josiahsiegel/claude-plugin-marketplace@tailwindcss-advanced-layouts` | Layouts complejos y responsive |
| `vercel-labs/agent-skills@web-design-guidelines` | Guías de UI/UX y accesibilidad |
| `supercent-io/skills-template@ui-component-patterns` | Arquitectura de componentes |
| `google-labs-code/stitch-skills@react:components` | Patrones de componentes React |
| `wshobson/agents@typescript-advanced-types` | Tipado avanzado de TypeScript |
| `antfu/skills@vite` | Configuración y build de Vite |
| `onmax/nuxt-skills@vitest` | Configuración y patrones de Vitest |
| `anthropics/skills@webapp-testing` | Estrategias de testing E2E |
| `supercent-io/skills-template@testing-strategies` | Estrategia de tests y cobertura |

Más skills en https://skills.sh/.
