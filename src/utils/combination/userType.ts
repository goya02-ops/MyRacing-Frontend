import type { CombinationUserType } from '../../types/entities';

// Única fuente del texto visible: el valor de datos ('common'/'premium') es
// lo que viaja a la API y nunca se muestra tal cual.
export const COMBINATION_USER_TYPE_LABELS: Record<CombinationUserType, string> =
  {
    common: 'Común',
    premium: 'Premium',
  };

export const COMBINATION_USER_TYPE_OPTIONS = Object.entries(
  COMBINATION_USER_TYPE_LABELS,
).map(([value, label]) => ({ value: value as CombinationUserType, label }));
