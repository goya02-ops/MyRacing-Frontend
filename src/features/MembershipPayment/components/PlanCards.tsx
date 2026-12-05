import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { RiCheckLine, RiCloseLine } from '@remixicon/react';
import type { Membership } from '../../../types/entities.ts';

interface PlanFeature {
  readonly label: string;
  readonly included: boolean;
}

const FREE_FEATURES: readonly PlanFeature[] = [
  { label: 'Ver carreras disponibles', included: true },
  { label: 'Inscripción a carreras comunes', included: true },
  { label: 'Perfil e historial de carreras', included: true },
  { label: 'Carreras y torneos exclusivos Premium', included: false },
];

const PREMIUM_FEATURES: readonly PlanFeature[] = [
  { label: 'Todo lo incluido en el plan Gratis', included: true },
  { label: 'Acceso a carreras y torneos exclusivos Premium', included: true },
  { label: 'Distintivo Premium visible en tu perfil', included: true },
  { label: 'Activación inmediata con un único pago', included: true },
];

interface PlanCardsProps {
  readonly membership?: Membership;
  readonly isLoading: boolean;
  readonly isError: boolean;
  readonly isPremium: boolean;
  readonly isAdmin: boolean;
  readonly hasPublicKey: boolean;
  readonly isCreatingPreference: boolean;
  readonly onUpgrade: () => void;
}

function FeatureList({
  features,
  accentColor,
}: Readonly<{ features: readonly PlanFeature[]; accentColor: string }>) {
  return (
    <ul className="space-y-3 font-poppins text-sm">
      {features.map((item) => (
        <li key={item.label} className="flex items-start gap-2.5">
          {item.included ? (
            <RiCheckLine
              size={18}
              className="shrink-0 mt-0.5"
              style={{ color: accentColor }}
              aria-hidden="true"
            />
          ) : (
            <RiCloseLine
              size={18}
              className="shrink-0 mt-0.5 text-white/30"
              aria-hidden="true"
            />
          )}
          <span
            className={
              item.included ? 'text-[#DAD2C8]' : 'text-white/35 line-through'
            }
          >
            {item.label}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function PlanCards({
  membership,
  isLoading,
  isError,
  isPremium,
  isAdmin,
  hasPublicKey,
  isCreatingPreference,
  onUpgrade,
}: Readonly<PlanCardsProps>) {
  const isCommonPlan = !isPremium && !isAdmin;

  const renderPremiumPrice = () => {
    if (isLoading) {
      return <Skeleton variant="text" width={140} height={52} />;
    }
    if (isError || !membership) {
      return (
        <span className="font-poppins text-xl font-semibold text-red-400">
          No disponible
        </span>
      );
    }
    return (
      <div className="flex items-baseline gap-2">
        <span className="font-montserrat text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
          ${membership.price}
        </span>
        <span className="font-poppins text-sm text-[#DAD2C8]/70">
          / pago único
        </span>
      </div>
    );
  };

  const renderPremiumCta = () => {
    if (isPremium) {
      return (
        <Button variant="outlined" fullWidth disabled>
          Plan actual
        </Button>
      );
    }
    if (isAdmin) {
      return (
        <Button variant="outlined" fullWidth disabled>
          Cuenta administradora
        </Button>
      );
    }
    return (
      <Button
        variant="contained"
        fullWidth
        loading={isCreatingPreference}
        disabled={isCreatingPreference || isLoading || isError || !hasPublicKey}
        onClick={onUpgrade}
        sx={{
          py: 1.35,
          fontWeight: 700,
          letterSpacing: '0.04em',
          backgroundColor: '#F6BB20',
          color: '#050608',
          transition: 'transform 180ms ease, box-shadow 180ms ease, background-color 180ms ease',
          '&:hover': {
            backgroundColor: '#F8CB4C',
            transform: 'translateY(-1px)',
            boxShadow: '0 8px 24px rgba(246, 187, 32, 0.28)',
          },
        }}
      >
        {isCreatingPreference ? 'Preparando pago...' : 'MEJORAR PLAN'}
      </Button>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="relative flex justify-center select-none pointer-events-none">
        <h1
          className="font-montserrat font-black lowercase text-[#F6BB20] tracking-[-0.04em] leading-[0.82] text-[clamp(4.75rem,20vw,10.5rem)]"
          style={{
            WebkitMaskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 50%, rgba(0,0,0,0.18) 100%)',
            maskImage:
              'linear-gradient(to bottom, rgba(0,0,0,1) 50%, rgba(0,0,0,0.18) 100%)',
          }}
        >
          planes
        </h1>
      </div>

      <div className="relative z-10 -mt-5 sm:-mt-9 md:-mt-12 grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
        <section className="rounded-2xl border border-white/15 bg-[#090B10]/82 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_12px_36px_rgba(0,0,0,0.45)]">
          <div>
            <div className="flex items-center justify-between gap-2 mb-5">
              <h2 className="font-poppins text-lg font-semibold uppercase tracking-wide text-white">
                GRATIS
              </h2>
              {isCommonPlan && (
                <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-poppins text-[11px] font-medium text-[#DAD2C8]">
                  Tu plan · Común
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-2 mb-6">
              <span className="font-montserrat text-4xl sm:text-5xl font-extrabold text-white tracking-tight">
                $0
              </span>
              <span className="font-poppins text-sm text-[#DAD2C8]/70">
                / para siempre
              </span>
            </div>

            <div className="border-t border-white/10 pt-5 mb-8">
              <FeatureList features={FREE_FEATURES} accentColor="#DAD2C8" />
            </div>
          </div>

          <Button variant="outlined" fullWidth disabled>
            {isCommonPlan ? 'Plan actual' : 'Incluido en Premium'}
          </Button>
        </section>

        <section className="rounded-2xl border border-[#F6BB20]/55 bg-[#0B0D14]/88 backdrop-blur-md p-6 sm:p-8 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(246,187,32,0.28),0_14px_40px_rgba(246,187,32,0.14)]">
          <div>
            <div className="flex items-center justify-between gap-2 mb-5">
              <h2 className="font-poppins text-lg font-semibold uppercase tracking-wide text-[#F6BB20]">
                PREMIUM
              </h2>
              <span
                className={
                  isPremium
                    ? 'rounded-full border border-[#F6BB20]/50 bg-[#F6BB20]/15 px-3 py-1 font-poppins text-[11px] font-semibold text-[#F6BB20]'
                    : 'rounded-full bg-[#F6BB20] px-3 py-1 font-poppins text-[11px] font-semibold text-[#050608]'
                }
              >
                {isPremium ? 'Tu plan · Premium' : 'Recomendado'}
              </span>
            </div>

            <div className="mb-6 min-h-[3.25rem] flex items-center">
              {renderPremiumPrice()}
            </div>

            <div className="border-t border-white/10 pt-5 mb-8">
              <FeatureList features={PREMIUM_FEATURES} accentColor="#F6BB20" />
            </div>
          </div>

          {renderPremiumCta()}
        </section>
      </div>

      {!hasPublicKey && (
        <Alert severity="error" variant="outlined" sx={{ mt: 3 }}>
          <AlertTitle>Error de Configuración</AlertTitle>
          La integración con Mercado Pago no está configurada (falta PUBLIC
          KEY).
        </Alert>
      )}

      {isError && (
        <Alert severity="error" variant="outlined" sx={{ mt: 3 }}>
          <AlertTitle>No pudimos cargar el precio</AlertTitle>
          Intentá recargar la página en unos segundos.
        </Alert>
      )}

      <p className="mt-6 text-center font-poppins text-xs text-[#DAD2C8]/85 drop-shadow-sm">
        {isAdmin
          ? 'Las cuentas administradoras no requieren membresía.'
          : 'Pago único procesado de forma segura por Mercado Pago · Activación inmediata'}
      </p>
    </div>
  );
}
