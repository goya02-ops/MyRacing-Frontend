import type { StatusVariant } from '../../../components/ui/StatusChip';

export interface StatusDisplay {
  readonly variant: StatusVariant;
  readonly label: string;
}

/**
 * Normaliza estados devueltos por el backend (p. ej. "active"/"inactive" o
 * "Activo"/"Inactivo") a variante visual y etiqueta en español.
 */
export function getEntityStatusDisplay(
  status?: string,
  feminine = false
): StatusDisplay {
  const normalized = status?.trim().toLowerCase() ?? '';

  if (normalized === 'active' || normalized === 'activo' || normalized === 'activa') {
    return { variant: 'success', label: feminine ? 'Activa' : 'Activo' };
  }

  if (normalized === 'inactive' || normalized === 'inactivo' || normalized === 'inactiva') {
    return { variant: 'error', label: feminine ? 'Inactiva' : 'Inactivo' };
  }

  return { variant: 'neutral', label: status?.trim() || 'Sin estado' };
}
