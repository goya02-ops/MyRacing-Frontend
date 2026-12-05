import Button from '@mui/material/Button';
import { AppTextField } from '../../../components/ui/AppTextField.tsx';

type Props = {
  form: {
    userName: string;
    realName: string;
    email: string;
    password: string;
    confirmPassword: string;
  };
  loading: boolean;
  error: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
};

const AUTH_FIELD_SX = {
  '& .MuiOutlinedInput-input::placeholder': {
    fontSize: '0.85rem',
  },
};

export function SignInForm({
  form,
  loading,
  error,
  onChange,
  onSubmit,
}: Props) {
  if (error) console.log(error);
  return (
    <form onSubmit={onSubmit} className="space-y-4 w-full">
      {error && <div className="text-red-600">{error}</div>}

      <div>
        <AppTextField
          name="userName"
          value={form.userName}
          onChange={onChange}
          placeholder="Username"
          sx={AUTH_FIELD_SX}
        />
      </div>

      <div>
        <AppTextField
          name="realName"
          value={form.realName}
          onChange={onChange}
          placeholder="Nombre real"
          sx={AUTH_FIELD_SX}
        />
      </div>

      <div>
        <AppTextField
          type="email"
          name="email"
          value={form.email}
          onChange={onChange}
          placeholder="Email"
          sx={AUTH_FIELD_SX}
        />
      </div>

      <div>
        <AppTextField
          type="password"
          name="password"
          value={form.password}
          onChange={onChange}
          placeholder="Contraseña"
          sx={AUTH_FIELD_SX}
        />
      </div>

      <div>
        <AppTextField
          type="password"
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={onChange}
          placeholder="Confirmar contraseña"
          sx={AUTH_FIELD_SX}
        />
      </div>

      <Button
        type="submit"
        variant="contained"
        fullWidth
        sx={{ mt: 2 }}
        disabled={loading}
        loading={loading}
      >
        {loading ? 'Registrando...' : 'Crear Cuenta'}
      </Button>
    </form>
  );
}
