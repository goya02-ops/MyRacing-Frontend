import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Caracterización del gate de CI: el CI debe correr tests
// reales (`pnpm test` y `pnpm test:e2e`, sin `--if-present`) y los scripts
// `test` / `test:e2e` deben ejecutar vitest / playwright reales (no `echo`).
// Se aserta sobre los fuentes porque son config de CI/build, no testeables
// importando el módulo (espejo del `ci-gate` del backend).
// Nota: se resuelve por `process.cwd()` (raíz del repo) en vez de
// `new URL(..., import.meta.url)` porque el entorno happy-dom no expone
// `import.meta.url` con esquema `file:` y `readFileSync` lo exige.
const ciYml = readFileSync(
  join(process.cwd(), '.github/workflows/ci.yml'),
  'utf-8',
);
const packageJson = JSON.parse(
  readFileSync(join(process.cwd(), 'package.json'), 'utf-8'),
) as { scripts?: Record<string, string> };

// Bloque de texto de un job de ci.yml: desde `  <job>:` hasta el siguiente
// job de primer nivel (líneas con 2 espacios de indentación).
function jobBlock(yml: string, job: string): string {
  const lines = yml.split('\n');
  const start = lines.findIndex((line) => line === `  ${job}:`);
  if (start === -1) throw new Error(`ci.yml no define el job \`${job}\``);
  const end = lines.findIndex(
    (line, i) => i > start && /^ {2}\S/.test(line),
  );
  return lines.slice(start, end === -1 ? undefined : end).join('\n');
}

// `env:` a nivel job (4 espacios): lo heredan todos los steps, incluidos el
// arranque del backend y la corrida de Playwright.
function jobEnv(block: string): string {
  const match = /^ {4}env:\n((?: {6}.*\n)+)/m.exec(`${block}\n`);
  if (!match) throw new Error('el job no define `env:` a nivel job');
  return match[1];
}

// Steps de un job, en orden: cada uno arranca en `      - ` (6 espacios) y
// llega hasta el siguiente step.
function jobSteps(block: string): string[] {
  return block.split(/^ {6}- /m).slice(1);
}

describe('CI gate', () => {
  it('ci.yml corre `pnpm test` sin `--if-present`', () => {
    expect(ciYml).toMatch(/run:\s*pnpm test\s*$/m);
    expect(ciYml).not.toContain('--if-present');
  });

  it('ci.yml corre `pnpm test:e2e` sin `--if-present`', () => {
    expect(ciYml).toMatch(/run:\s*pnpm test:e2e\s*$/m);
    expect(ciYml).not.toContain('--if-present');
  });

  it('el script `test` ejecuta vitest real, no un placeholder `echo`', () => {
    expect(packageJson.scripts?.test ?? '').toContain('vitest');
    expect(packageJson.scripts?.test ?? '').not.toContain('echo');
  });

  it('el script `test:e2e` ejecuta playwright real, no un placeholder `echo`', () => {
    expect(packageJson.scripts?.['test:e2e'] ?? '').toContain('playwright');
    expect(packageJson.scripts?.['test:e2e'] ?? '').not.toContain('echo');
  });
});

describe('CI gate: E2E contra el backend con admin semilla', () => {
  const e2eJob = jobBlock(ciYml, 'e2e');

  it('el job e2e expone SEED_ADMIN_EMAIL con un email @test.com a backend y Playwright', () => {
    expect(jobEnv(e2eJob)).toMatch(/^\s*SEED_ADMIN_EMAIL:\s*\S+@test\.com\s*$/m);
  });

  it('el job e2e genera SEED_ADMIN_PASSWORD aleatoria, la enmascara y la exporta antes de arrancar el backend', () => {
    const steps = jobSteps(e2eJob);
    const generaPassword = steps.findIndex(
      (step) =>
        /::add-mask::\$/.test(step) &&
        /SEED_ADMIN_PASSWORD=\$\S*.*>>\s*"?\$GITHUB_ENV"?/.test(step),
    );
    const arrancaBackend = steps.findIndex((step) =>
      /^name:\s*Start backend\s*$/m.test(step),
    );
    expect(generaPassword).toBeGreaterThanOrEqual(0);
    expect(arrancaBackend).toBeGreaterThanOrEqual(0);
    expect(generaPassword).toBeLessThan(arrancaBackend);
  });

  it('ci.yml no asigna SEED_ADMIN_PASSWORD en ningún env (pisaría la password generada)', () => {
    expect(ciYml).not.toMatch(/^\s*SEED_ADMIN_PASSWORD:/m);
  });
});

// Condición `if:` que restringe un job a PRs contra main y pushes a main.
const SOLO_MAIN =
  /if:[\s\S]*github\.base_ref == 'main'[\s\S]*github\.ref == 'refs\/heads\/main'/;

describe('CI gate: backend del E2E según la rama destino', () => {
  const e2eJob = jobBlock(ciYml, 'e2e');
  const steps = jobSteps(e2eJob);
  const resuelveBackend = steps.findIndex((step) =>
    /git ls-remote\s+\S*goya02-ops\/MyRacing-Backend\S*\s+refs\/heads\/develop/.test(
      step,
    ),
  );
  const pasoResolucion = steps[resuelveBackend] ?? '';
  const idResolucion = /^\s*id:\s*(\S+)\s*$/m.exec(pasoResolucion)?.[1] ?? '';
  const checkoutBackend = steps.findIndex((step) =>
    /repository:\s*goya02-ops\/MyRacing-Backend/.test(step),
  );
  const refBackend =
    /^\s*ref:\s*(.+?)\s*$/m.exec(steps[checkoutBackend] ?? '')?.[1] ?? '';

  it('fija en el env del job el SHA completo del backend validado para el release', () => {
    expect(jobEnv(e2eJob)).toMatch(/^\s*BACKEND_RELEASE_SHA:\s*[0-9a-f]{40}\s*$/m);
  });

  it('fuera de main resuelve el HEAD de backend/develop al correr', () => {
    expect(resuelveBackend).toBeGreaterThanOrEqual(0);
    expect(pasoResolucion).toMatch(/TARGET_BRANCH:\s*\$\{\{\s*github\.base_ref \|\| github\.ref_name\s*\}\}/);
  });

  it('contra main usa el SHA fijado para el release', () => {
    expect(pasoResolucion).toMatch(/"\$TARGET_BRANCH" = "main"[\s\S]*sha="\$BACKEND_RELEASE_SHA"/);
  });

  it('registra en el log el SHA del backend que va a usar y valida que sea un SHA completo', () => {
    expect(pasoResolucion).toMatch(/echo "Backend para el E2E: \$sha/);
    expect(pasoResolucion).toContain('^[0-9a-f]{40}$');
  });

  it('clona el backend en el SHA resuelto, no en una rama', () => {
    expect(idResolucion).not.toBe('');
    expect(checkoutBackend).toBeGreaterThan(resuelveBackend);
    expect(refBackend).toBe(`\${{ steps.${idResolucion}.outputs.sha }}`);
  });
});

describe('CI gate: checks obligatorios', () => {
  it('escanea secretos con gitleaks fijado por SHA sobre el historial del cambio', () => {
    const job = jobBlock(ciYml, 'secrets-scan');
    expect(job).toMatch(/uses:\s*gitleaks\/gitleaks-action@[0-9a-f]{40}\b/);
    expect(job).toMatch(/fetch-depth:\s*0/);
    expect(job).not.toMatch(/^\s*if:/m);
  });

  it('el script `test:coverage:report` genera lcov sin aplicar el umbral del 80%', () => {
    const script = packageJson.scripts?.['test:coverage:report'] ?? '';
    expect(script).toMatch(/^vitest run --coverage\b/);
    expect(script).toContain('--coverage.reporter=lcov');
    for (const metrica of ['lines', 'functions', 'branches', 'statements']) {
      expect(script).toContain(`--coverage.thresholds.${metrica}=0`);
    }
  });

  it('el análisis de SonarCloud corre en develop y main con cobertura y espera el Quality Gate', () => {
    const job = jobBlock(ciYml, 'sonar');
    expect(job).not.toMatch(/^\s*if:/m);
    expect(job).toMatch(/run:\s*pnpm test:coverage:report\s*$/m);
    expect(job).toMatch(/uses:\s*SonarSource\/sonarqube-scan-action@[0-9a-f]{40}\b/);
    expect(job).toContain('-Dsonar.qualitygate.wait=true');
    expect(job).toMatch(/fetch-depth:\s*0/);
  });

  it('sonar-project.properties toma la cobertura del lcov de vitest', () => {
    const propiedades = readFileSync(
      join(process.cwd(), 'sonar-project.properties'),
      'utf-8',
    );
    expect(propiedades).toMatch(/^sonar\.projectKey=goya02-ops_MyRacing-Frontend$/m);
    expect(propiedades).toMatch(/^sonar\.javascript\.lcov\.reportPaths=coverage\/lcov\.info$/m);
  });

  it('la cobertura total ≥80% y el Quality Gate del proyecto solo corren contra main', () => {
    expect(jobBlock(ciYml, 'coverage')).toMatch(SOLO_MAIN);
    expect(jobBlock(ciYml, 'coverage')).toMatch(/run:\s*pnpm test:coverage\s*$/m);
    expect(jobBlock(ciYml, 'quality-gate')).toMatch(SOLO_MAIN);
  });
});

describe('CI gate: secretos', () => {
  const jobsConSecretos = ciYml
    .split(/^(?= {2}[\w-]+:$)/m)
    .slice(1)
    .filter((block) => /secrets\.(?!SONAR_TOKEN\b|GITHUB_TOKEN\b)\w+/.test(block))
    .map((block) => block.split(':')[0].trim());

  it('los secretos del E2E solo los ve el job e2e', () => {
    expect(jobsConSecretos).toEqual(['e2e']);
  });

  it('no usa `pull_request_target` (expondría secretos a PRs de forks)', () => {
    expect(ciYml).not.toContain('pull_request_target');
  });

  it('el token del workflow es de solo lectura por defecto', () => {
    expect(ciYml).toMatch(/^permissions:\n {2}contents: read$/m);
  });
});
