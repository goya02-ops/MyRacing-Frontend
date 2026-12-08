import React from 'react';
import { LoginForm } from '../components/LoginForm';
import { SignInForm } from '../components/SignInForm';
import { AuthSocialIcons } from '../components/AuthSocialIcons';

interface AuthFormPanelProps {
  type: 'login' | 'signup';
  isActive: boolean;
  logic: {
    form: any;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    onSubmit: (e: React.FormEvent) => void;
    loading: boolean;
    error: string;
    successMessage?: string;
  };
}

const formPanelBaseClasses =
  'flex flex-col items-center bg-gray-950/20 backdrop-blur-lg border border-gray-700/50 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-y-auto md:absolute md:top-0 md:left-0 md:h-full md:w-1/2 md:px-10 md:py-12';

export const AuthFormPanel: React.FC<AuthFormPanelProps> = ({
  type,
  isActive,
  logic,
}) => {
  const isLogin = type === 'login';
  const showSuccess = !isLogin && !!logic.successMessage;
  const isVisiblePanel = isLogin ? !isActive : isActive;

  // En móvil (< md) solo se muestra el panel activo a ancho completo;
  // en escritorio (md+) ambos paneles mantienen la transición deslizante 50/50.
  const animationClasses = `${formPanelBaseClasses} ${
    isLogin ? 'z-20' : 'z-10'
  } ${
    isVisiblePanel
      ? 'relative w-full rounded-2xl px-5 py-8 sm:px-8 opacity-100 pointer-events-auto'
      : 'hidden md:flex md:opacity-0 md:pointer-events-none'
  } ${
    isActive
      ? 'md:translate-x-full md:rounded-r-2xl md:rounded-l-none'
      : 'md:translate-x-0 md:rounded-l-2xl md:rounded-r-none'
  }`;

  return (
    <div className={animationClasses}>
      <h1 className="text-3xl font-bold text-gray-100">
        {isLogin ? 'Iniciar Sesión' : 'Crear Cuenta'}
      </h1>
      <AuthSocialIcons />
      <span className="text-sm text-gray-400">
        o usa tu email {isLogin ? 'y contraseña' : 'para registrarte'}
      </span>

      {isLogin ? (
        <LoginForm
          form={logic.form}
          onChange={logic.onChange}
          onSubmit={logic.onSubmit}
          loading={logic.loading}
          error={logic.error}
          errorClassName={showSuccess ? 'text-green-400' : 'text-red-600'}
        />
      ) : (
        <SignInForm
          form={logic.form}
          onChange={logic.onChange}
          onSubmit={logic.onSubmit}
          loading={logic.loading}
          error={logic.error}
        />
      )}
    </div>
  );
};
