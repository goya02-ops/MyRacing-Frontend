import { useState } from 'react';
import Button from '@mui/material/Button';
import { useUser } from '../../../context/UserContext';
import { useMinimumLoading } from '../../../hooks/useMinimumLoading';

export function AuthButtons() {
  const { user, logout } = useUser();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const showLoading = useMinimumLoading(isLoggingOut);

  // El logout del contexto ya revoca el grant (BE #73); acá solo se muestra el
  // estado de carga mientras corre.
  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (user) {
    return (
      <Button
        onClick={() => {
          void handleLogout();
        }}
        loading={showLoading}
        variant="outlined"
      >
        {showLoading ? 'Cerrando sesión...' : 'Cerrar Sesión'}
      </Button>
    );
  }

  return null;
}
