import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// Caracterización de la frontera servicio/UI: `fetchWithAuth` pertenece a la
// capa de servicios. Ningún componente, página ni hook debe importarlo.
// Se aserta sobre los fuentes porque el criterio es arquitectónico.
const SRC = join(process.cwd(), 'src');
const SERVICES_DIR = `services${sep}`;

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(fullPath);
    if (!/\.(ts|tsx)$/.test(entry.name)) return [];
    if (/\.(test|spec)\.(ts|tsx)$/.test(entry.name)) return [];
    return [fullPath];
  });
}

function importsFetchWithAuth(content: string): boolean {
  return /import\s*\{[^}]*\bfetchWithAuth\b[^}]*\}\s*from\s*['"][^'"]*apiClient(?:\.ts)?['"]/.test(
    content,
  );
}

describe('frontera de servicios', () => {
  it('solo los archivos de src/services importan fetchWithAuth', () => {
    const offenders = sourceFiles(SRC)
      .filter((file) => !relative(SRC, file).startsWith(SERVICES_DIR))
      .filter((file) => importsFetchWithAuth(readFileSync(file, 'utf-8')))
      .map((file) => relative(SRC, file));

    expect(offenders).toEqual([]);
  });
});
