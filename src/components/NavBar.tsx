import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import {
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  TabNavigation,
  TabNavigationLink,
} from './tremor/TremorComponents.tsx';

import { RiMenuLine } from '@remixicon/react';
import { MonzaLogo } from './MonzaLogo.tsx';

type NavbarProps = {
  overlay?: boolean;
};

export function Navbar({ overlay = false }: Readonly<NavbarProps>) {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const handleNavigate = (path: string) => {
    navigate(path);
  };

  const navLinkClassName =
    'border-b-0 font-poppins text-sm font-medium uppercase tracking-wider pb-0';

  return (
    <div
      className={
        overlay
          ? 'absolute top-0 left-0 right-0 z-50 w-full bg-gradient-to-b from-black/75 via-black/35 to-transparent'
          : 'top-0 z-50 w-full'
      }
    >
      <div className="mx-auto max-w-7xl">
        <div className="grid grid-cols-3 items-center px-4 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleNavigate('/')}
            aria-label="MyRacing - Ir al inicio"
            className="justify-self-start py-1.5 text-white hover:opacity-90 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-lg"
          >
            <MonzaLogo />
          </button>

          <div className="hidden md:flex justify-center">
            <TabNavigation className="border-b-0 border-transparent dark:border-transparent">
              <TabNavigationLink
                className={navLinkClassName}
                data-active={location.pathname === '/' ? '' : undefined}
                onClick={() => handleNavigate('/')}
              >
                Carreras Disponibles
              </TabNavigationLink>

              {user && (
                <>
                  <TabNavigationLink
                    className={navLinkClassName}
                    data-active={
                      location.pathname === '/my-profile' ? '' : undefined
                    }
                    onClick={() => handleNavigate('/my-profile')}
                  >
                    Mi Perfil
                  </TabNavigationLink>
                  <TabNavigationLink
                    className={navLinkClassName}
                    data-active={
                      location.pathname === '/membership-payment'
                        ? ''
                        : undefined
                    }
                    onClick={() => handleNavigate('/membership-payment')}
                  >
                    Pagar membresía
                  </TabNavigationLink>
                </>
              )}

              {user?.type === 'admin' && (
                <TabNavigationLink
                  className={navLinkClassName}
                  data-active={
                    location.pathname === '/admin-dashboard' ? '' : undefined
                  }
                  onClick={() => handleNavigate('/admin-dashboard')}
                >
                  Panel de Administración
                </TabNavigationLink>
              )}
            </TabNavigation>
          </div>

          {/* Columna 3: Botones de Sesión y Menú Móvil */}
          <div className="flex items-center justify-end py-4">
            {/* Botón de Sesión para Escritorio */}
            {/* Oculto en pantallas pequeñas, visible a partir de 'md' */}
            <div className="hidden md:flex">
              {!user ? (
                <Button onClick={() => handleNavigate('/login-register')}>
                  Iniciar Sesión
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    void logout();
                  }}
                >
                  Cerrar Sesión
                </Button>
              )}
            </div>

            {/* Botón de Menú y Drawer para Móvil */}
            {/* Visible en pantallas pequeñas, oculto a partir de 'md' */}
            <div className="flex md:hidden">
              <Drawer>
                <DrawerTrigger asChild>
                  {/* Botón de hamburguesa */}
                  <Button variant="ghost" className="p-2">
                    <RiMenuLine className="h-6 w-6 text-white" />
                  </Button>
                </DrawerTrigger>
                <DrawerContent>
                  <DrawerHeader>
                    <DrawerTitle>Menú</DrawerTitle>
                  </DrawerHeader>
                  <DrawerBody>
                    {/* Replicamos los enlaces de navegación dentro del Drawer */}
                    <nav className="flex flex-col space-y-2">
                      <DrawerClose asChild>
                        <Button
                          variant={
                            location.pathname === '/' ? 'primary' : 'ghost'
                          }
                          className="w-full justify-start"
                          onClick={() => handleNavigate('/')}
                        >
                          Carreras Disponibles
                        </Button>
                      </DrawerClose>

                      {user && (
                        <>
                          <DrawerClose asChild>
                            <Button
                              variant={
                                location.pathname === '/my-profile'
                                  ? 'primary'
                                  : 'ghost'
                              }
                              className="w-full justify-start"
                              onClick={() => handleNavigate('/my-profile')}
                            >
                              Mi Perfil
                            </Button>
                          </DrawerClose>
                          <DrawerClose asChild>
                            <Button
                              variant={
                                location.pathname === '/membership-payment'
                                  ? 'primary'
                                  : 'ghost'
                              }
                              className="w-full justify-start"
                              onClick={() =>
                                handleNavigate('/membership-payment')
                              }
                            >
                              Pagar membresía
                            </Button>
                          </DrawerClose>
                        </>
                      )}

                      {user?.type === 'admin' && (
                        <DrawerClose asChild>
                          <Button
                            variant={
                              location.pathname === '/admin-dashboard'
                                ? 'primary'
                                : 'ghost'
                            }
                            className="w-full justify-start"
                            onClick={() => handleNavigate('/admin-dashboard')}
                          >
                            Panel de Administración
                          </Button>
                        </DrawerClose>
                      )}
                    </nav>
                  </DrawerBody>
                  <DrawerFooter>
                    {/* Replicamos los botones de sesión en el pie del Drawer */}
                    <DrawerClose asChild>
                      {!user ? (
                        <Button
                          className="w-full"
                          onClick={() => handleNavigate('/login-register')}
                        >
                          Iniciar Sesión
                        </Button>
                      ) : (
                        <Button
                          className="w-full"
                          variant="secondary"
                          onClick={() => {
                            void logout();
                          }}
                        >
                          Cerrar Sesión
                        </Button>
                      )}
                    </DrawerClose>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
