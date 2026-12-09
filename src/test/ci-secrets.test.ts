import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// SonarCloud BLOCKER: el ci.yml no debe contener credenciales MySQL
// hardcodeadas. GitHub rechaza `${{ secrets.* }}` dentro de
// `jobs.e2e.services` ("Unrecognized named-value: 'secrets'"), por lo que
// MySQL se levanta en un step con `docker run -d`.
// La DB del E2E es efímera: las passwords (app y root) se generan al azar en
// cada corrida, enmascaradas en el log, y se exportan como variables de
// entorno. El usuario de la app se define una sola vez (`DB_USER` del job) y
// todos los comandos lo leen de ahí.
// Alcance SOLO credenciales MySQL: los `ci_*` (JWT/MercadoPago) son
// placeholders de test y no se tocan.
// Nota: se resuelve por `process.cwd()` (raíz del repo) en vez de
// `new URL(..., import.meta.url)` porque el entorno happy-dom no expone
// `import.meta.url` con esquema `file:` y `readFileSync` lo exige
// (mismo patrón que `ci-gate.test.ts`).
const ciYml = readFileSync(
  join(process.cwd(), '.github/workflows/ci.yml'),
  'utf-8',
);

const EPHEMERAL_PASSWORDS = ['DB_PASSWORD', 'MYSQL_ROOT_PASSWORD'] as const;

describe('CI secrets', () => {
  it('el job E2E no usa bloque `services:` (MySQL va en un step con docker run)', () => {
    expect(ciYml).not.toMatch(/services:\s*\n\s*mysql:/);
  });

  it.each(EPHEMERAL_PASSWORDS)(
    '%s se genera al azar por corrida, enmascarada y exportada a GITHUB_ENV',
    (name) => {
      expect(ciYml).toMatch(
        new RegExp(String.raw`${name}="\$\(openssl rand -hex \d+\)"`),
      );
      expect(ciYml).toContain(`echo "::add-mask::$${name}"`);
      expect(ciYml).toContain(`echo "${name}=$${name}" >> "$GITHUB_ENV"`);
    },
  );

  it('ninguna clave de password MySQL tiene un valor literal en el YAML', () => {
    const passwordLines = ciYml
      .split('\n')
      .filter((line) => /^\s*(DB|MYSQL|MYSQL_ROOT)_PASSWORD:/.test(line));
    expect(passwordLines).toEqual([]);
  });

  it('el usuario de la app se define una sola vez en el env del job', () => {
    const userLines = ciYml
      .split('\n')
      .filter((line) => /^\s*DB_USER:/.test(line));
    expect(userLines).toHaveLength(1);
  });

  it('MySQL y sus pings leen el usuario y las passwords de variables de entorno', () => {
    expect(ciYml).toContain('-e MYSQL_USER="$DB_USER"');
    expect(ciYml).toContain('-e MYSQL_PASSWORD="$DB_PASSWORD"');
    expect(ciYml).toContain('-e MYSQL_ROOT_PASSWORD="$MYSQL_ROOT_PASSWORD"');
    expect(ciYml).not.toMatch(/-u admin\b/);
    expect(ciYml).not.toMatch(/MYSQL_USER=admin\b/);
  });
});
