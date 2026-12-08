import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';

import { RiCloseLine, RiMenuLine } from '@remixicon/react';
import { MonzaLogo } from './MonzaLogo.tsx';

type NavbarProps = {
  overlay?: boolean;
};

export function Navbar({ overlay = false }: Readonly<NavbarProps>) {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNavigate = (path: string) => {
    setDrawerOpen(false);
    navigate(path);
  };

  const navItems = [
    { path: '/', label: 'Carreras Disponibles' },
    ...(user
      ? [
          { path: '/my-profile', label: 'Mi Perfil' },
          { path: '/membership-payment', label: 'Mi Plan' },
        ]
      : []),
    ...(user?.type === 'admin'
      ? [{ path: '/admin-dashboard', label: 'Panel de Administración' }]
      : []),
  ];

  const navLinkClassName =
    "relative font-poppins text-sm font-medium uppercase tracking-wider pb-1.5 text-[#DAD2C8] hover:text-[#DAD2C8] data-[active]:text-white after:content-[''] after:absolute after:bottom-0 after:left-1/2 after:-translate-x-1/2 after:h-[1.5px] after:w-0 after:bg-[#DAD2C8] after:transition-[width] after:duration-200 after:ease-out hover:after:w-3/5 data-[active]:after:w-full data-[active]:after:bg-white";

  return (
    <div
      className={
        overlay
          ? 'absolute top-0 left-0 right-0 z-50 w-full bg-gradient-to-b from-black/75 via-black/35 to-transparent'
          : 'relative top-0 z-50 w-full'
      }
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleNavigate('/')}
            aria-label="MyRacing - Ir al inicio"
            className="shrink-0 py-1.5 text-white hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-lg"
          >
            <MonzaLogo />
          </button>

          <div className="hidden lg:flex lg:flex-1 lg:justify-center">
            <nav
              aria-label="Navegación principal"
              className="flex items-center gap-6 whitespace-nowrap"
            >
              {navItems.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  className={navLinkClassName}
                  data-active={
                    location.pathname === item.path ? '' : undefined
                  }
                  onClick={() => handleNavigate(item.path)}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Columna 3: Botones de Sesión y Menú Móvil */}
          <div className="flex shrink-0 items-center justify-end py-4">
            {/* Botón de Sesión para Escritorio */}
            {/* Oculto en pantallas pequeñas/tablet, visible a partir de 'lg' */}
            <div className="hidden lg:flex">
              {!user ? (
                <Button
                  variant="contained"
                  onClick={() => handleNavigate('/login-register')}
                  sx={{
                    backgroundColor: '#DAD2C8',
                    color: '#000000',
                    '&:hover': { backgroundColor: '#FFFFFF' },
                  }}
                >
                  Iniciar Sesión
                </Button>
              ) : (
                <Button
                  variant="contained"
                  onClick={() => {
                    void logout();
                  }}
                  sx={{
                    backgroundColor: '#DAD2C8',
                    color: '#000000',
                    '&:hover': { backgroundColor: '#FFFFFF' },
                  }}
                >
                  Cerrar Sesión
                </Button>
              )}
            </div>

            {/* Botón de Menú y Drawer para Móvil y Tablet */}
            {/* Visible debajo de 'lg', oculto a partir de 'lg' */}
            <div className="flex lg:hidden">
              <Button
                variant="text"
                aria-label="Abrir menú"
                sx={{ minWidth: 0, p: 1 }}
                onClick={() => setDrawerOpen(true)}
              >
                <RiMenuLine className="h-6 w-6 text-white" />
              </Button>
              <Drawer
                anchor="right"
                open={drawerOpen}
                onClose={() => setDrawerOpen(false)}
                slotProps={{
                  paper: {
                    sx: {
                      width: 288,
                      bgcolor: '#050505',
                      backgroundImage: 'none',
                      borderLeft: '1px solid #1F1D1A',
                      display: 'flex',
                      flexDirection: 'column',
                      p: 2,
                    },
                  },
                }}
              >
                <div className="flex items-center justify-between pb-3">
                  <Typography variant="h6" sx={{ color: '#FFFFFF' }}>
                    Menú
                  </Typography>
                  <IconButton
                    aria-label="Cerrar menú"
                    size="small"
                    onClick={() => setDrawerOpen(false)}
                  >
                    <RiCloseLine size={20} />
                  </IconButton>
                </div>
                <Divider sx={{ mb: 2, borderColor: '#1F1D1A' }} />

                <nav className="flex flex-1 flex-col space-y-2">
                  {navItems.map((item) => (
                    <Button
                      key={item.path}
                      variant={
                        location.pathname === item.path ? 'contained' : 'text'
                      }
                      fullWidth
                      sx={{ justifyContent: 'flex-start' }}
                      onClick={() => handleNavigate(item.path)}
                    >
                      {item.label}
                    </Button>
                  ))}
                </nav>

                <Divider sx={{ my: 2, borderColor: '#1F1D1A' }} />
                {!user ? (
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={() => handleNavigate('/login-register')}
                  >
                    Iniciar Sesión
                  </Button>
                ) : (
                  <Button
                    fullWidth
                    variant="outlined"
                    onClick={() => {
                      setDrawerOpen(false);
                      void logout();
                    }}
                  >
                    Cerrar Sesión
                  </Button>
                )}
              </Drawer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
