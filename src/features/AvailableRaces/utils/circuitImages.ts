import type { Combination } from '../../../types/entities';
import { getCircuitName } from '../../../utils/combination/getters';
import type { CategoryGroup } from './categoryGroups';
import {
  type AssetImageEntry,
  buildAssetEntries,
  slugifyAssetKey,
} from './imageMatching';

const circuitImageModules = import.meta.glob<string>(
  '../../../assets/circuits/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' },
);

const categoryImageModules = import.meta.glob<string>(
  '../../../assets/categories/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' },
);

/**
 * Fondos degradados atmosféricos usados cuando aún no hay fotos locales en
 * `src/assets/circuits/`.
 */
export const CIRCUIT_FALLBACK_GRADIENTS: readonly string[] = [
  'radial-gradient(circle at 75% 28%, rgba(242, 113, 39, 0.34), transparent 52%), radial-gradient(circle at 20% 80%, rgba(48, 152, 217, 0.24), transparent 55%), linear-gradient(135deg, #0b1220 0%, #161b29 48%, #090c14 100%)',
  'radial-gradient(circle at 72% 35%, rgba(48, 152, 217, 0.34), transparent 52%), radial-gradient(circle at 25% 75%, rgba(242, 113, 39, 0.18), transparent 55%), linear-gradient(135deg, #07111d 0%, #102033 52%, #080c13 100%)',
  'radial-gradient(circle at 78% 30%, rgba(239, 68, 68, 0.28), transparent 50%), radial-gradient(circle at 18% 72%, rgba(242, 113, 39, 0.22), transparent 52%), linear-gradient(135deg, #160c11 0%, #23141a 48%, #090b11 100%)',
  'radial-gradient(circle at 70% 25%, rgba(16, 185, 129, 0.24), transparent 50%), radial-gradient(circle at 22% 78%, rgba(48, 152, 217, 0.24), transparent 55%), linear-gradient(135deg, #081514 0%, #0f2424 50%, #070b10 100%)',
  'radial-gradient(circle at 74% 32%, rgba(245, 158, 11, 0.28), transparent 52%), radial-gradient(circle at 20% 76%, rgba(148, 163, 184, 0.2), transparent 55%), linear-gradient(135deg, #13110c 0%, #211c14 48%, #090b10 100%)',
];

export const slugifyCircuitKey = slugifyAssetKey;

function findNamedCircuitImage(
  circuit: { denomination: string; abbreviation: string },
  entries: AssetImageEntry[],
): string | null {
  const abbrSlug = slugifyAssetKey(circuit.abbreviation);
  if (abbrSlug) {
    const abbrMatch = entries.find((entry) => entry.slug === abbrSlug);
    if (abbrMatch) return abbrMatch.url;

    if (abbrSlug.length >= 3) {
      const prefixMatch = entries.find((entry) =>
        entry.slug.startsWith(abbrSlug),
      );
      if (prefixMatch) return prefixMatch.url;
    }
  }

  const denomSlug = slugifyAssetKey(circuit.denomination);
  if (denomSlug) {
    const exactMatch = entries.find((entry) => entry.slug === denomSlug);
    if (exactMatch) return exactMatch.url;

    const partialMatch = entries.find(
      (entry) =>
        entry.slug.length >= 3 &&
        (denomSlug.includes(entry.slug) || entry.slug.includes(denomSlug)),
    );
    if (partialMatch) return partialMatch.url;
  }

  return null;
}

/**
 * Resuelve la imagen correspondiente a un circuito a partir de un mapa de assets.
 */
export function resolveCircuitImageFromMap(
  group: { id?: number; denomination: string; abbreviation: string },
  index: number,
  imageMap: Record<string, string>,
): string | null {
  const entries = buildAssetEntries(imageMap);
  if (entries.length === 0) {
    return null;
  }

  const namedMatch = findNamedCircuitImage(group, entries);
  if (namedMatch) {
    return namedMatch;
  }

  const seed = Math.abs(group.id ?? index);
  return entries[seed % entries.length].url;
}

/**
 * Resuelve una foto de circuito para una categoría agrupada a partir de un mapa de assets.
 */
export function resolveCategoryCircuitImageFromMap(
  group: Pick<CategoryGroup, 'id' | 'combinations'>,
  index: number,
  imageMap: Record<string, string>,
): string | null {
  const entries = buildAssetEntries(imageMap);
  if (entries.length === 0) {
    return null;
  }

  for (const combination of group.combinations) {
    const namedMatch = findNamedCircuitImage(
      {
        denomination: getCircuitName(combination),
        abbreviation:
          combination.circuitVersion?.circuit?.abbreviation?.trim() ?? '',
      },
      entries,
    );
    if (namedMatch) {
      return namedMatch;
    }
  }

  const seed = Math.abs(group.id ?? index);
  return entries[seed % entries.length].url;
}

/**
 * Resuelve la foto del circuito de una combinación puntual a partir de un mapa de assets.
 */
export function resolveCombinationCircuitImageFromMap(
  combination: Combination,
  fallbackIndex: number,
  imageMap: Record<string, string>,
): string | null {
  return resolveCircuitImageFromMap(
    {
      id: combination.circuitVersion?.circuit?.id,
      denomination: getCircuitName(combination),
      abbreviation:
        combination.circuitVersion?.circuit?.abbreviation?.trim() ?? '',
    },
    fallbackIndex,
    imageMap,
  );
}

/**
 * Devuelve la imagen local del circuito de una combinación puntual desde `src/assets/circuits/`.
 */
export function resolveCombinationCircuitImage(
  combination: Combination,
  fallbackIndex: number,
): string | null {
  return resolveCombinationCircuitImageFromMap(
    combination,
    fallbackIndex,
    circuitImageModules,
  );
}

/**
 * Devuelve la imagen local de circuito para una categoría desde `src/assets/circuits/`
 * o `null` si no hay fotos.
 */
export function resolveCategoryCircuitImage(
  group: Pick<CategoryGroup, 'id' | 'combinations'>,
  index: number,
): string | null {
  return resolveCategoryCircuitImageFromMap(group, index, circuitImageModules);
}

/**
 * Busca una imagen específica para una categoría por abreviación o nombre.
 * No aplica fallback de rotación para permitir caer luego en la foto del circuito.
 */
export function resolveCategoryImageFromMap(
  category: Pick<CategoryGroup, 'denomination' | 'abbreviation'>,
  imageMap: Record<string, string>,
): string | null {
  const entries = buildAssetEntries(imageMap);
  if (entries.length === 0) {
    return null;
  }
  return findNamedCircuitImage(category, entries);
}

/**
 * Devuelve la imagen específica de la categoría desde `src/assets/categories/`
 * o `null` si no hay coincidencia.
 */
export function resolveCategoryImage(
  category: Pick<CategoryGroup, 'denomination' | 'abbreviation'>,
): string | null {
  return resolveCategoryImageFromMap(category, categoryImageModules);
}
