import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act, cleanup } from '@testing-library/react';
import type { ChangeEvent, FormEvent } from 'react';

import { useSignIn } from './useSignInForm';
import { signIn } from '../../../services/authService';

vi.mock('../../../services/authService', () => ({
  signIn: vi.fn(),
}));

const mockSignIn = vi.mocked(signIn);
const TOO_SHORT_MESSAGE = 'La contraseña debe tener al menos 8 caracteres';

function renderSignIn() {
  const setLoading = vi.fn();
  const setError = vi.fn();
  const onSuccess = vi.fn();
  const { result } = renderHook(() =>
    useSignIn({ setLoading, setError, onSuccess }),
  );
  return { result, setError, onSuccess };
}

function changeField(
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void,
  name: string,
  value: string,
) {
  act(() => {
    handleChange({ target: { name, value } } as ChangeEvent<HTMLInputElement>);
  });
}

function fillForm(
  handleChange: (e: ChangeEvent<HTMLInputElement>) => void,
  password: string,
) {
  changeField(handleChange, 'userName', 'piloto');
  changeField(handleChange, 'realName', 'Piloto Uno');
  changeField(handleChange, 'email', 'piloto@test.com');
  changeField(handleChange, 'password', password);
  changeField(handleChange, 'confirmPassword', password);
}

function submitEvent(): FormEvent {
  return { preventDefault: vi.fn() } as unknown as FormEvent;
}

describe('useSignIn', () => {
  afterEach(() => {
    cleanup();
    mockSignIn.mockReset();
  });

  it('rechaza una contraseña de 7 caracteres sin llamar al registro', async () => {
    const { result, setError } = renderSignIn();
    fillForm(result.current.handleChange, '1234567');

    await act(async () => {
      await result.current.handleSubmit(submitEvent());
    });

    expect(setError).toHaveBeenLastCalledWith(TOO_SHORT_MESSAGE);
    expect(mockSignIn).not.toHaveBeenCalled();
  });

  it('acepta una contraseña de exactamente 8 caracteres y registra al usuario', async () => {
    const registered = { message: 'ok' };
    mockSignIn.mockResolvedValue(registered);
    const { result, setError, onSuccess } = renderSignIn();
    fillForm(result.current.handleChange, '12345678');

    await act(async () => {
      await result.current.handleSubmit(submitEvent());
    });

    expect(setError).not.toHaveBeenCalledWith(TOO_SHORT_MESSAGE);
    expect(mockSignIn).toHaveBeenCalledWith(
      expect.objectContaining({ password: '12345678' }),
    );
    expect(onSuccess).toHaveBeenCalledWith(registered);
  });
});
