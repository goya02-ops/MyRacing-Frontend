const simulatorImageModules = import.meta.glob<string>(
  '../../../assets/simulators/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' },
);

const simulatorBackgroundModules = import.meta.glob<string>(
  '../../../assets/simulators/backgrounds/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' },
);

/**
 * Gradientes oscuros elegantes usados cuando un simulador aún no tiene portada
 * en `src/assets/simulators/`.
 */
export const SIMULATOR_FALLBACK_GRADIENTS: readonly string[] = [
  'radial-gradient(circle at 30% 25%, rgba(242, 113, 39, 0.36), transparent 60%), linear-gradient(145deg, #171923 0%, #0b0d14 100%)',
  'radial-gradient(circle at 70% 25%, rgba(48, 152, 217, 0.36), transparent 60%), linear-gradient(145deg, #101b29 0%, #090d14 100%)',
  'radial-gradient(circle at 50% 25%, rgba(239, 68, 68, 0.32), transparent 60%), linear-gradient(145deg, #1f1217 0%, #0b0c12 100%)',
  'radial-gradient(circle at 35% 30%, rgba(16, 185, 129, 0.3), transparent 60%), linear-gradient(145deg, #0e1e1c 0%, #080c10 100%)',
  'radial-gradient(circle at 65% 30%, rgba(168, 85, 247, 0.3), transparent 60%), linear-gradient(145deg, #181326 0%, #090a11 100%)',
];

/**
 * Normaliza el nombre de un simulador a un slug comparable.
 */
export function slugifySimulatorKey(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Obtiene iniciales/monograma legible para un simulador sin imagen propia.
 * Ej: "Assetto Corsa Competizione" -> "ACC", "iRacing" -> "IR".
 */
export function getSimulatorMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'SIM';
  if (words.length === 1) {
    return words[0].slice(0, 3).toUpperCase();
  }
  return words
    .slice(0, 4)
    .map((word) => word[0])
    .join('')
    .toUpperCase();
}

type ImageEntry = {
  slug: string;
  url: string;
};

function extractFileSlug(path: string): string {
  const fileName = path.split(/[/\\]/).pop() ?? '';
  const baseName = fileName.replace(/\.[^.]+$/, '');
  return slugifySimulatorKey(baseName);
}

/**
 * Resuelve la imagen de un simulador desde un mapa de assets.
 * Prioriza coincidencia exacta por nombre, luego por siglas, luego coincidencia
 * parcial priorizando slugs más largos. Devuelve `null` si no hay imagen propia.
 */
export function resolveSimulatorImageFromMap(
  simulatorName: string,
  imageMap: Record<string, string>,
): string | null {
  const entries: ImageEntry[] = Object.entries(imageMap)
    .map(([path, url]) => ({ slug: extractFileSlug(path), url }))
    .filter((entry) => entry.slug.length > 0 && Boolean(entry.url))
    .sort((a, b) => b.slug.length - a.slug.length || a.slug.localeCompare(b.slug));

  if (entries.length === 0) {
    return null;
  }

  const nameSlug = slugifySimulatorKey(simulatorName);
  if (nameSlug) {
    const exactMatch = entries.find((entry) => entry.slug === nameSlug);
    if (exactMatch) return exactMatch.url;
  }

  const monogramSlug = slugifySimulatorKey(getSimulatorMonogram(simulatorName));
  if (monogramSlug) {
    const monogramMatch = entries.find((entry) => entry.slug === monogramSlug);
    if (monogramMatch) return monogramMatch.url;
  }

  if (nameSlug) {
    const partialMatch = entries.find(
      (entry) =>
        entry.slug.length >= 3 &&
        (nameSlug.includes(entry.slug) || entry.slug.includes(nameSlug)),
    );
    if (partialMatch) return partialMatch.url;
  }

  return null;
}

/**
 * Devuelve la imagen local del simulador desde `src/assets/simulators/` o `null`.
 */
export function resolveSimulatorImage(simulatorName: string): string | null {
  return resolveSimulatorImageFromMap(simulatorName, simulatorImageModules);
}

/**
 * Devuelve la foto de auto de fondo del simulador desde `src/assets/simulators/backgrounds/` o `null`.
 */
export function resolveSimulatorBackground(
  simulatorName: string,
): string | null {
  return resolveSimulatorImageFromMap(simulatorName, simulatorBackgroundModules);
}
