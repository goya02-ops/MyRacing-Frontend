import type { Constructor } from '../types/entityMeta.ts';
import { entityMetaByClass } from '../types/entityMeta.ts';
import { fetchWithAuth } from './apiClient.ts';
import { normalizeRelations } from '../utils/normalizeEntity.ts';
import { errorMessageFrom } from './apiError.ts';

async function throwIfNotOk(res: Response, fallback: string): Promise<void> {
  if (res.ok) return;
  throw new Error(await errorMessageFrom(res, fallback));
}

export interface PaginatedEntities<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

export async function fetchEntities<T>(cls: Constructor<T>): Promise<T[]> {
  const metadata = entityMetaByClass.get(cls);
  if (!metadata) throw new Error('Clase no registrada');
  const res = await fetchWithAuth(`${metadata.endpoint}`);
  await throwIfNotOk(res, 'Error al obtener la lista');
  const json = await res.json();
  return json.data;
}

export async function fetchEntityPage<T>(
  cls: Constructor<T>,
  { limit, offset }: { limit: number; offset: number },
): Promise<PaginatedEntities<T>> {
  const metadata = entityMetaByClass.get(cls);
  if (!metadata) throw new Error('Clase no registrada');
  const query = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  const res = await fetchWithAuth(
    `${metadata.endpoint}?${query.toString()}`,
  );
  await throwIfNotOk(res, 'Error al obtener la lista');
  const json = (await res.json()) as PaginatedEntities<T>;
  return {
    data: json.data,
    total: json.total,
    limit: json.limit,
    offset: json.offset,
  };
}

/**
 * Recorre todas las páginas de un listado paginado. Se usa solo para
 * validaciones que necesitan el conjunto completo (p. ej. duplicados),
 * no para renderizar listados.
 */
export async function fetchAllEntityPages<T>(
  cls: Constructor<T>,
  pageSize: number = 50,
): Promise<T[]> {
  const all: T[] = [];
  let offset = 0;

  for (;;) {
    const page = await fetchEntityPage(cls, { limit: pageSize, offset });
    all.push(...page.data);
    if (page.data.length === 0) break;
    offset += page.data.length;
    if (offset >= page.total) break;
  }

  return all;
}

export async function fetchOne<T extends { id?: number }>(
  cls: Constructor<T>,
  entity: T
): Promise<T> {
  const metadata = entityMetaByClass.get(cls);
  if (!metadata) throw new Error('Clase no registrada');
  const res = await fetchWithAuth(`${metadata.endpoint}/${entity.id}`);
  await throwIfNotOk(res, 'Error al obtener la entidad');
  const json = await res.json();
  return json.data;
}
export async function saveEntity<T extends { id?: number }>(
  cls: Constructor<T>,
  entity: T
): Promise<T> {
  const metadata = entityMetaByClass.get(cls);
  if (!metadata) throw new Error('Clase no registrada');

  const normalized = normalizeRelations(entity);

  const method = entity.id ? 'PUT' : 'POST';
  const url = entity.id
    ? `${metadata.endpoint}/${entity.id}`
    : `${metadata.endpoint}`;
  const res = await fetchWithAuth(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(normalized),
  });
  await throwIfNotOk(res, 'Error al guardar la entidad');
  const json = await res.json();
  return json.data;
}

export async function deleteEntity<T>(
  cls: Constructor<T>,
  id: number
): Promise<void> {
  const metadata = entityMetaByClass.get(cls);
  if (!metadata) throw new Error('Clase no registrada');
  const res = await fetchWithAuth(`${metadata.endpoint}/${id}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error('Error eliminando entidad');
}
