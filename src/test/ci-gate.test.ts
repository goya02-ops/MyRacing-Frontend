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
  const backendRef =
    /repository:\s*goya02-ops\/MyRacing-Backend[\s\S]*?^\s*ref:\s*(\S+)/m.exec(
      e2eJob,
    )?.[1] ?? '';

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

  it('el backend del E2E sigue fijado por SHA completo, no por rama', () => {
    expect(backendRef).toMatch(/^[0-9a-f]{40}$/);
  });
});
