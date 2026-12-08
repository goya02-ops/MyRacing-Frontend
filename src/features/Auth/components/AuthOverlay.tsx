import React from 'react';
import Button from '@mui/material/Button';

interface AuthOverlayProps {
  isActive: boolean;
  setIsActive: (active: boolean) => void;
}

const overlayContainerBaseClasses =
  'hidden md:block absolute top-0 left-1/2 h-full w-1/2 overflow-hidden bg-gray-900 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] z-40';
const overlayPanelWrapperClasses =
  'relative -left-full h-full w-[200%] bg-gradient-to-r from-[#F6BB20] to-[#D99B0C] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]';
const overlayContentPanelClasses =
  'absolute top-0 flex h-full w-1/2 flex-col items-start justify-center gap-4 px-10 text-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]';
const overlayContentPanelRightClasses =
  'absolute top-0 flex h-full w-1/2 flex-col items-end justify-center gap-4 px-10 text-right transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]';

export const AuthOverlay: React.FC<AuthOverlayProps> = ({
  isActive,
  setIsActive,
}) => (
  <div
    className={`${overlayContainerBaseClasses} ${
      isActive
        ? '-translate-x-full rounded-l-2xl'
        : 'translate-x-0 rounded-r-2xl'
    }`}
  >
    <div
      className={`${overlayPanelWrapperClasses} ${
        isActive ? 'translate-x-1/2' : 'translate-x-0'
      }`}
    >
      {/* Panel izquierdo del overlay (Login) */}
      <div
        className={`${overlayContentPanelClasses} ${
          isActive ? 'translate-x-0' : '-translate-x-4'
        }`}
      >
        <h1 className="font-heading text-3xl lg:text-4xl font-bold uppercase tracking-tight text-[#090A0D]">
          Hola, te esperábamos
        </h1>
        <p className="text-sm text-[#090A0D]/85">
          Para seguir conectado, por favor inicia sesión con tu información
          personal
        </p>
        <Button
          variant="contained"
          sx={{
            mt: 1,
            px: 5,
            backgroundColor: '#000000',
            color: '#FFFFFF',
            '&:hover': { backgroundColor: '#DAD2C8', color: '#000000' },
          }}
          onClick={() => setIsActive(false)}
        >
          Iniciar sesión
        </Button>
      </div>

      {/* Panel derecho del overlay (Registro) */}
      <div
        className={`${overlayContentPanelRightClasses} right-0 ${
          isActive ? 'translate-x-4' : 'translate-x-0'
        }`}
      >
        <h1 className="font-heading text-3xl lg:text-4xl font-bold uppercase tracking-tight text-[#090A0D]">
          Hola, bienvenido
        </h1>
        <p className="text-sm text-[#090A0D]/85">
          Ingresa tus datos personales y comienza tu viaje con nosotros
        </p>
        <Button
          variant="contained"
          sx={{
            mt: 1,
            px: 5,
            backgroundColor: '#000000',
            color: '#FFFFFF',
            '&:hover': { backgroundColor: '#DAD2C8', color: '#000000' },
          }}
          onClick={() => setIsActive(true)}
        >
          Crear cuenta
        </Button>
      </div>
    </div>
  </div>
);
