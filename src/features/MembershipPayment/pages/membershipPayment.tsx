import { initMercadoPago, Payment } from '@mercadopago/sdk-react';
import { useCallback, useMemo, useState } from 'react';
import type { ComponentProps } from 'react';
import { useMembershipPage } from '../hooks/useMembershipPayment.ts';
import { useNavigate } from 'react-router-dom';
import type { PaymentFormData } from '../../../services/membershipService.ts';
import { toast } from '../../../components/ui/useToast.ts';
import { PlanCards } from '../components/PlanCards.tsx';
import { CheckoutStep } from '../components/CheckoutStep.tsx';

type PaymentBrickOnSubmit = ComponentProps<typeof Payment>['onSubmit'];
type PaymentBrickOnError = NonNullable<
  ComponentProps<typeof Payment>['onError']
>;

const MP_PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY;
if (MP_PUBLIC_KEY) {
  initMercadoPago(MP_PUBLIC_KEY, {
    locale: 'es-AR',
  });
} else {
  console.error('VITE_MP_PUBLIC_KEY no está definida en .env.local');
}

const membershipBgModules = import.meta.glob<string>(
  '../../../assets/membership/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG,WEBP,AVIF}',
  { eager: true, import: 'default' }
);
const MEMBERSHIP_SIDE_IMAGE_URL = Object.values(membershipBgModules)[0] ?? null;

export default function MembershipPage() {
  const navigate = useNavigate();
  const [dismissedCheckout, setDismissedCheckout] = useState(false);
  const {
    membership,
    isLoading,
    isError,
    isPremium,
    isAdmin,
    preferenceId,
    isCreatingPreference,
    handleCreatePreference,
    processPaymentAsync,
  } = useMembershipPage();

  const initialization = useMemo(
    () => ({
      preferenceId: preferenceId ?? undefined,
      amount: membership?.price ?? 0,
    }),
    [preferenceId, membership?.price]
  );

  const customization = useMemo(
    () => ({
      visual: {
        style: {
          theme: 'default' as const,
        },
      },
      paymentMethods: {
        ticket: 'all' as const,
        creditCard: 'all' as const,
        prepaidCard: 'all' as const,
        debitCard: 'all' as const,
        mercadoPago: 'all' as const,
      },
    }),
    []
  );

  const onSubmit: PaymentBrickOnSubmit = useCallback(
    async ({ selectedPaymentMethod, formData }) => {
      if (!formData) {
        console.log(
          `Pago delegado al Webhook. Método: ${selectedPaymentMethod || 'N/A'}.`
        );

        navigate('/payment-status');

        return;
      }

      // El fallo avisa con toast desde la mutación (useMembershipPage) y
      // el rechazo se propaga al Brick.
      const result = await processPaymentAsync(
        formData as unknown as PaymentFormData
      );
      navigate(
        `/payment-status?payment_id=${encodeURIComponent(result.paymentId)}`
      );
      return;
    },
    [processPaymentAsync, navigate]
  );

  const onError: PaymentBrickOnError = useCallback(async (error) => {
    toast({
      variant: 'error',
      title: 'Error en el medio de pago',
      description: error instanceof Error ? error.message : String(error),
    });
  }, []);

  const onReady = useCallback(async () => {
    // Brick cargado
  }, []);
  const handleUpgrade = useCallback(() => {
    setDismissedCheckout(false);
    if (!preferenceId) {
      handleCreatePreference();
    }
  }, [preferenceId, handleCreatePreference]);

  const showCheckout =
    Boolean(MP_PUBLIC_KEY) &&
    !isLoading &&
    !isError &&
    !isPremium &&
    !isAdmin &&
    Boolean(preferenceId) &&
    !dismissedCheckout;

  return (
    <div className="min-h-screen w-full flex items-center bg-[#050608] overflow-hidden">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        {showCheckout ? (
          <div className="mx-auto max-w-xl">
            <CheckoutStep
              price={membership?.price}
              initialization={initialization}
              customization={customization}
              onSubmit={onSubmit}
              onError={onError}
              onReady={onReady}
              onBack={() => setDismissedCheckout(true)}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 flex flex-col items-center lg:items-start">
              <h1 className="font-poppins text-3xl sm:text-4xl lg:text-[42px] font-semibold leading-tight tracking-tight text-white text-center lg:text-left mb-4">
                Elegí entre nuestros planes
              </h1>

              {MEMBERSHIP_SIDE_IMAGE_URL && (
                <div
                  aria-hidden="true"
                  className="hidden lg:flex w-full items-center justify-center pointer-events-none select-none mt-4"
                >
                  <img
                    src={MEMBERSHIP_SIDE_IMAGE_URL}
                    alt=""
                    className="w-[115%] max-w-none -ml-6 object-contain"
                    style={{
                      WebkitMaskImage:
                        'radial-gradient(ellipse 80% 78% at 50% 52%, #000 60%, transparent 100%)',
                      maskImage:
                        'radial-gradient(ellipse 80% 78% at 50% 52%, #000 60%, transparent 100%)',
                    }}
                  />
                </div>
              )}
            </div>

            <div className="lg:col-span-6 flex justify-center lg:justify-end">
              <PlanCards
                membership={membership}
                isLoading={isLoading}
                isError={isError}
                isPremium={isPremium}
                isAdmin={isAdmin}
                hasPublicKey={Boolean(MP_PUBLIC_KEY)}
                isCreatingPreference={isCreatingPreference}
                onUpgrade={handleUpgrade}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
