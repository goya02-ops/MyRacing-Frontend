import type { Constructor } from '../types/entityMeta';

/**
 * Constantes centralizadas para las queryKeys de React Query.
 * Usar estas constantes en lugar de strings hardcodeados para evitar errores
 * y mantener consistencia en toda la aplicación.
 */

/**
 * Namespace de las listas de entidades genéricas.
 * No usar `cls.name` a pelo: en el bundle de producción los nombres de clase
 * se minifican y las keys de entidades distintas colisionarían en la caché.
 */
export const ENTITY_KEY = 'entity';

export const QUERY_KEYS = {
  // Perfil de usuario
  PROFILE: 'userProfile',

  // Membresía
  MEMBERSHIP: 'currentMembership',

  // Pagos
  PAYMENT_STATUS: 'paymentStatus',

  // Carreras y combinaciones
  COMBINATIONS: 'currentCombinations',
  RACES_FOR_COMBINATION: 'racesForCombination',
  MY_RACES: 'myRaceUsers',

  // Admin - Simulador
  SIMULATOR_VERSIONS: 'simulatorVersions',
} as const;

/**
 * Genera la queryKey de la lista de una entidad genérica.
 * Único punto de entrada para las keys de entidades: la usan
 * useEntityQuery, useEntityMutation y useEntityCRUD para que el cacheo
 * y la invalidación hablen siempre el mismo idioma.
 */
export const createEntityKey = <T>(cls: Constructor<T>) =>
  [ENTITY_KEY, cls.name] as const;

/**
 * Key de un listado paginado. Cuelga de `createEntityKey` para que la
 * invalidación de mutaciones (`{ queryKey: createEntityKey(cls) }`) alcance
 * también a las páginas infinitas.
 */
export const createEntityInfiniteKey = <T>(
  cls: Constructor<T>,
  pageSize: number,
) => [...createEntityKey(cls), 'infinite', pageSize] as const;

/**
 * Genera una queryKey para pagos con ID dinámico
 */
export const createPaymentStatusKey = (paymentId: string) => 
  [QUERY_KEYS.PAYMENT_STATUS, paymentId] as const;

/**
 * Genera una queryKey para carreras de una combinación
 */
export const createRacesForCombinationKey = (combinationId: number) =>
  [QUERY_KEYS.RACES_FOR_COMBINATION, combinationId] as const;
