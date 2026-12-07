import { describe, it, expect } from 'vitest';
import { MIN_PASSWORD_LENGTH, PASSWORD_TOO_SHORT_MESSAGE } from './passwordRules';

describe('passwordRules', () => {
  it('exige el mismo mínimo de caracteres que el backend', () => {
    expect(MIN_PASSWORD_LENGTH).toBe(8);
  });

  it('el mensaje de contraseña corta informa el mínimo vigente', () => {
    expect(PASSWORD_TOO_SHORT_MESSAGE).toBe(
      'La contraseña debe tener al menos 8 caracteres',
    );
  });
});
