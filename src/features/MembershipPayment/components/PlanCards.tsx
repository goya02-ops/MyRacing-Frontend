import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import {
  RiCheckLine,
  RiCloseLine,
  RiFlag2Line,
  RiVipCrownLine,
} from '@remixicon/react';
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
    <ul className="space-y-2.5 font-poppins text-[13px]">
      {features.map((item) => (
        <li key={item.label} className="flex items-start gap-2.5">
          {item.included ? (
            <RiCheckLine
              size={16}
              className="shrink-0 mt-0.5"
              style={{ color: accentColor }}
              aria-hidden="true"
            />
          ) : (
            <RiCloseLine
              size={16}
              className="shrink-0 mt-0.5 text-white/25"
              aria-hidden="true"
            />
          )}
          <span
            className={
              item.included ? 'text-[#DAD2C8]' : 'text-white/30 line-through'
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
      return <Skeleton variant="text" width={110} height={44} />;
    }
    if (isError || !membership) {
      return (
        <span className="font-poppins text-lg font-semibold text-red-400">
          No disponible
        </span>
      );
    }
    return (
      <div className="flex items-baseline gap-1.5">
        <span className="font-poppins text-3xl sm:text-4xl font-bold text-white tracking-tight tabular-nums">
          ${membership.price}
        </span>
        <span className="font-poppins text-xs text-[#DAD2C8]/60">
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
          py: 1.05,
          fontWeight: 600,
          backgroundColor: '#F6BB20',
          color: '#050608',
          '&:hover': {
            backgroundColor: '#F8CB4C',
          },
        }}
      >
        {isCreatingPreference ? 'Preparando pago...' : 'MEJORAR PLAN'}
      </Button>
    );
  };

  return (
    <div className="w-full max-w-[40rem]">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        <section className="rounded-2xl border border-white/10 bg-[#0B0D12] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-white/5 text-[#DAD2C8]">
                  <RiFlag2Line size={16} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-poppins text-base font-semibold text-white leading-tight">
                    Gratis
                  </h2>
                  <p className="font-poppins text-[11px] text-[#DAD2C8]/60">
                    Para carreras comunes
                  </p>
                </div>
              </div>
              {isCommonPlan && (
                <span className="rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 font-poppins text-[11px] font-medium text-[#DAD2C8]">
                  Tu plan · Común
                </span>
              )}
            </div>

            <div className="flex items-baseline gap-1.5 mb-5 min-h-[2.75rem]">
              <span className="font-poppins text-3xl sm:text-4xl font-bold text-white tracking-tight tabular-nums">
                $0
              </span>
              <span className="font-poppins text-xs text-[#DAD2C8]/60">
                / para siempre
              </span>
            </div>

            <div className="border-t border-white/10 pt-4 mb-6">
              <FeatureList features={FREE_FEATURES} accentColor="#DAD2C8" />
            </div>
          </div>

          <Button variant="outlined" fullWidth disabled sx={{ py: 1.05 }}>
            {isCommonPlan ? 'Plan actual' : 'Incluido en Premium'}
          </Button>
        </section>

        <section className="rounded-2xl border border-[#F6BB20]/60 bg-[#0B0D12] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#F6BB20]/30 bg-[#F6BB20]/10 text-[#F6BB20]">
                  <RiVipCrownLine size={16} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-poppins text-base font-semibold text-[#F6BB20] leading-tight">
                    Premium
                  </h2>
                  <p className="font-poppins text-[11px] text-[#DAD2C8]/60">
                    Acceso total a torneos
                  </p>
                </div>
              </div>
              <span
                className={
                  isPremium
                    ? 'rounded-full border border-[#F6BB20]/50 bg-[#F6BB20]/15 px-2.5 py-0.5 font-poppins text-[11px] font-semibold text-[#F6BB20]'
                    : 'rounded-full bg-[#F6BB20] px-2.5 py-0.5 font-poppins text-[11px] font-semibold text-[#050608]'
                }
              >
                {isPremium ? 'Tu plan · Premium' : 'Recomendado'}
              </span>
            </div>

            <div className="mb-5 min-h-[2.75rem] flex items-center">
              {renderPremiumPrice()}
            </div>

            <div className="border-t border-white/10 pt-4 mb-6">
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

      <p className="mt-6 text-center font-poppins text-xs text-[#DAD2C8]/55">
        {isAdmin
          ? 'Las cuentas administradoras no requieren membresía.'
          : 'Pago único procesado de forma segura por Mercado Pago · Activación inmediata'}
      </p>
    </div>
  );
}
