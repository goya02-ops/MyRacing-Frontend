import { describe, expect, it } from 'vitest';
import { getEntityStatusDisplay } from './statusDisplay';

describe('getEntityStatusDisplay', () => {
  it('normaliza active/Activo como success y Activo', () => {
    expect(getEntityStatusDisplay('active')).toEqual({
      variant: 'success',
      label: 'Activo',
    });
    expect(getEntityStatusDisplay('Activo')).toEqual({
      variant: 'success',
      label: 'Activo',
    });
    expect(getEntityStatusDisplay('active', true)).toEqual({
      variant: 'success',
      label: 'Activa',
    });
  });

  it('normaliza inactive/Inactivo como error e Inactivo', () => {
    expect(getEntityStatusDisplay('inactive')).toEqual({
      variant: 'error',
      label: 'Inactivo',
    });
    expect(getEntityStatusDisplay('Inactivo', true)).toEqual({
      variant: 'error',
      label: 'Inactiva',
    });
  });

  it('usa neutral para valores desconocidos o vacíos', () => {
    expect(getEntityStatusDisplay(undefined)).toEqual({
      variant: 'neutral',
      label: 'Sin estado',
    });
  });
});
