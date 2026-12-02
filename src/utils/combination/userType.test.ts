import { describe, it, expect } from 'vitest';
import {
  COMBINATION_USER_TYPE_LABELS,
  COMBINATION_USER_TYPE_OPTIONS,
} from './userType';

describe('userType de combinación: valores y etiquetas', () => {
  it('asocia cada valor de datos con su etiqueta visible', () => {
    expect(COMBINATION_USER_TYPE_LABELS).toEqual({
      common: 'Común',
      premium: 'Premium',
    });
  });

  it('ofrece exactamente "common" y "premium", en ese orden, con sus etiquetas', () => {
    expect(COMBINATION_USER_TYPE_OPTIONS).toEqual([
      { value: 'common', label: 'Común' },
      { value: 'premium', label: 'Premium' },
    ]);
  });
});
