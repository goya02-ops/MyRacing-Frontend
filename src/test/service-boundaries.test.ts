import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

// Frontera servicio/UI: `apiClient` (fetchWithAuth, manejo de sesión y
// refresh) pertenece a la capa de servicios. Ningún archivo fuera de
// src/services puede importarlo, de ninguna forma. Se aserta sobre los
// fuentes porque el criterio es arquitectónico.
const SRC = join(process.cwd(), 'src');
const SERVICES_DIR = `services${sep}`;

// Especificador cuyo último segmento es exactamente `apiClient` (con o sin
// extensión): './apiClient', '../services/apiClient.ts', etc.
const API_CLIENT_SPECIFIER = String.raw`['"](?:[^'"]*/)?apiClient(?:\.[jt]sx?)?['"]`;

// `from '...'` cubre import con nombre, por defecto, namespace, de tipos y
// re-exports (`export ... from`); `import '...'` e `import('...')` cubren
// el import por efecto lateral y el dinámico.
const API_CLIENT_IMPORT = new RegExp(
  String.raw`(?:\bfrom|\bimport\s*\(?)\s*${API_CLIENT_SPECIFIER}`,
);

function importsFromApiClient(content: string): boolean {
  return API_CLIENT_IMPORT.test(content);
}

function sourceFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) return sourceFiles(fullPath);
    if (!/\.(ts|tsx)$/.test(entry.name)) return [];
    if (/\.(test|spec)\.(ts|tsx)$/.test(entry.name)) return [];
    return [fullPath];
  });
}

describe('importsFromApiClient', () => {
  it.each([
    ["import { fetchWithAuth } from '../services/apiClient';"],
    ["import { clearStoredSession } from '../services/apiClient.ts';"],
    ['import { API_BASE_URL } from "./services/apiClient";'],
    ["import {\n  fetchWithAuth,\n  setAuthFailureHandler,\n} from '../../services/apiClient';"],
    ["import * as apiClient from '../services/apiClient';"],
    ["import type { Foo } from '../services/apiClient';"],
    ["export { fetchWithAuth } from '../services/apiClient';"],
    ["export * from '../services/apiClient.ts';"],
    ["const client = await import('../services/apiClient');"],
    ["import ( '../services/apiClient' )"],
    ["import '../services/apiClient';"],
  ])('detecta como import de apiClient: %s', (content) => {
    expect(importsFromApiClient(content)).toBe(true);
  });

  it.each([
    ["import { fetchAll } from '../services/apiService';"],
    ["import { logIn } from '../services/authService';"],
    ["import { mock } from '../test/apiClientMock';"],
    ["import { x } from './myApiClient';"],
    ["// la UI nunca usa apiClient directo"],
    ["const label = 'apiClient';"],
  ])('no detecta como import de apiClient: %s', (content) => {
    expect(importsFromApiClient(content)).toBe(false);
  });
});

describe('frontera de servicios', () => {
  it('solo los archivos de src/services importan desde apiClient', () => {
    const offenders = sourceFiles(SRC)
      .filter((file) => !relative(SRC, file).startsWith(SERVICES_DIR))
      .filter((file) => importsFromApiClient(readFileSync(file, 'utf-8')))
      .map((file) => relative(SRC, file));

    expect(offenders).toEqual([]);
  });
});
