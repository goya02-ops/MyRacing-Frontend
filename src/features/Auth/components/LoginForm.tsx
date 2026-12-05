import { Link } from 'react-router-dom';
import Button from '@mui/material/Button';
import { AppTextField } from '../../../components/ui/AppTextField.tsx';
import { useMinimumLoading } from '../../../hooks/useMinimumLoading.ts';

type Props = {
  form: { emailOrUsername: string; password: string };
  loading: boolean;
  error: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  errorClassName?: string;
};

const AUTH_FIELD_SX = {
  '& .MuiOutlinedInput-input::placeholder': {
    fontSize: '0.85rem',
  },
};

export function LoginForm({
  form,
  loading,
  error,
  onChange,
  onSubmit,
  errorClassName = 'text-red-600',
}: Props) {
  const visibleLoading = useMinimumLoading(loading, 300);
  return (
    <form onSubmit={onSubmit} className="space-y-4 w-full">
      {error && <div className={errorClassName}>{error}</div>}

      <AppTextField
        type="text"
        id="emailOrUsername"
        name="emailOrUsername"
        value={form.emailOrUsername}
        onChange={onChange}
        autoComplete="username"
        placeholder="Email o username"
        sx={AUTH_FIELD_SX}
      />

      <AppTextField
        type="password"
        id="password"
        name="password"
        value={form.password}
        onChange={onChange}
        autoComplete="current-password"
        placeholder="Contraseña"
        sx={AUTH_FIELD_SX}
      />

      <Button
        type="submit"
        variant="contained"
        fullWidth
        sx={{ mt: 2 }}
        loading={visibleLoading}
      >
        {visibleLoading ? 'Cargando...' : 'Iniciar sesión'}
      </Button>

      <div className="text-center mt-4 pt-2">
        <Link
          to="/password-recovery"
          className="text-sm text-gray-400 hover:text-blue-400 transition-colors"
        >
          ¿Olvidaste tu contraseña?
        </Link>
      </div>
    </form>
  );
}
