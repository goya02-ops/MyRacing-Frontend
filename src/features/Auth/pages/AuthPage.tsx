// import React from 'react';
import { useAuthPageLogic } from '../hooks/useAuthPageLogic.ts';

import { AuthFormPanel } from '../components/AuthFormPanel.tsx';
import { AuthOverlay } from '../components/AuthOverlay.tsx';

export default function AuthPage() {
  const {
    isActive,
    setIsActive,
    loginLogic,
    signInLogic,
    handleLoginSubmit,
    handleSignInSubmit,
  } = useAuthPageLogic();

  return (
    <div className="w-full flex flex-col items-center justify-center py-6 md:py-8">
      <div
        role="group"
        aria-label="Modo de acceso"
        className="mb-4 grid w-full max-w-[820px] grid-cols-2 gap-1 rounded-xl border border-[#1F1D1A] bg-[#0A0A09] p-1 md:hidden"
      >
        <button
          type="button"
          aria-pressed={!isActive}
          onClick={() => setIsActive(false)}
          className={`rounded-lg px-3 py-2 font-sans text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20] ${
            !isActive
              ? 'bg-[#F6BB20] text-[#0A0A09] font-semibold'
              : 'text-[#D6CEC2] hover:text-white'
          }`}
        >
          Iniciar Sesión
        </button>
        <button
          type="button"
          aria-pressed={isActive}
          onClick={() => setIsActive(true)}
          className={`rounded-lg px-3 py-2 font-sans text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F6BB20] ${
            isActive
              ? 'bg-[#F6BB20] text-[#0A0A09] font-semibold'
              : 'text-[#D6CEC2] hover:text-white'
          }`}
        >
          Crear Cuenta
        </button>
      </div>

      <div className="relative mx-auto h-auto min-h-0 md:min-h-[600px] w-full max-w-[820px] overflow-hidden">
        {/* 2. PANEL DE REGISTRO (SIGN UP) */}
        <AuthFormPanel
          type="signup"
          isActive={isActive}
          logic={{
            ...signInLogic,
            onSubmit: handleSignInSubmit,
          }}
        />

        {/* 3. PANEL DE LOGIN (SIGN IN) */}
        <AuthFormPanel
          type="login"
          isActive={isActive}
          logic={{
            ...loginLogic,
            onSubmit: handleLoginSubmit,
            successMessage: loginLogic.error.includes('Registro exitoso')
              ? loginLogic.error
              : undefined,
          }}
        />

        {/* 4. OVERLAY ANIMADO */}
        <AuthOverlay isActive={isActive} setIsActive={setIsActive} />
      </div>
    </div>
  );
}
