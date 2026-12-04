import { initMercadoPago, Payment } from '@mercadopago/sdk-react';
import { useCallback, useMemo } from 'react';
import type { ComponentProps } from 'react';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Divider from '@mui/material/Divider';
import { StatusChip } from '../../../components/ui/StatusChip.tsx';
import Spinner from '../../../components/Spinner.tsx';
import { useMembershipPage } from '../hooks/useMembershipPayment.ts';
import {
  RiAlertFill,
  RiCheckboxCircleFill,
  RiCopperCoinFill,
} from '@remixicon/react';
import { useNavigate } from 'react-router-dom';
import type { PaymentFormData } from '../../../services/membershipService.ts';
import { toast } from '../../../components/ui/useToast.ts';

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

export default function MembershipPage() {
  const navigate = useNavigate();
  const {
    user,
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
  const renderContent = () => {
    if (!MP_PUBLIC_KEY) {
      return (
        <Alert
          severity="error"
          variant="outlined"
          icon={<RiAlertFill size={20} />}
          sx={{ mt: 2 }}
        >
          <AlertTitle>Error de Configuración</AlertTitle>
          La integración con Mercado Pago no está configurada (falta PUBLIC
          KEY).
        </Alert>
      );
    }

    if (isLoading) {
      return (
        <div className="flex justify-center py-10">
          <Spinner>Cargando membresía...</Spinner>
        </div>
      );
    }

    if (isError || !membership) {
      return (
        <Alert
          severity="error"
          variant="outlined"
          icon={<RiAlertFill size={20} />}
          sx={{ mt: 2 }}
        >
          <AlertTitle>Error</AlertTitle>
          No se pudo cargar el precio de la membresía. Por favor, intente más
          tarde.
        </Alert>
      );
    }

    if (isPremium) {
      return (
        <Alert
          severity="success"
          variant="outlined"
          icon={<RiCheckboxCircleFill size={20} />}
          sx={{ mt: 2 }}
        >
          <AlertTitle>¡Ya sos Premium!</AlertTitle>
          Tu cuenta ya goza de todos los beneficios. No necesitas realizar
          ningún pago.
        </Alert>
      );
    }

    if (isAdmin) {
      return (
        <Alert
          severity="warning"
          variant="outlined"
          icon={<RiCheckboxCircleFill size={20} />}
          sx={{ mt: 2 }}
        >
          <AlertTitle>
            ¡El administrador no tiene que pagar membresía!
          </AlertTitle>
        </Alert>
      );
    }

    return (
      <>
        <div className="text-center">
          <p className="text-sm text-[#DAD2C8]">Precio actual</p>
          <p className="font-heading text-6xl font-bold text-[#F6BB20] my-2">
            ${membership.price}
          </p>
          <p className="text-sm text-[#DAD2C8]/70">
            Pago único para acceso Premium (Vigente desde:{' '}
            {new Date(membership.dateFrom).toLocaleDateString('es-AR')})
          </p>
        </div>
        <Divider />
        <p className="text-[#DAD2C8]">
          Al hacerte Premium, tendrás acceso a carreras y torneos exclusivos que
          están marcados en la plataforma.
        </p>

        {!preferenceId ? (
          <Button
            variant="contained"
            fullWidth
            onClick={() => handleCreatePreference()}
            loading={isCreatingPreference}
            disabled={isCreatingPreference}
            startIcon={
              isCreatingPreference ? undefined : <RiCopperCoinFill size={18} />
            }
            sx={{
              mt: 3,
              backgroundColor: '#DAD2C8',
              color: '#000000',
              '&:hover': { backgroundColor: '#FFFFFF' },
            }}
          >
            {isCreatingPreference
              ? 'Generando link de pago...'
              : 'Pagar y convertirme en Premium'}
          </Button>
        ) : (
          <div
            className="mt-6 w-full flex justify-center"
            id="wallet_container"
          >
            <Payment
              initialization={initialization}
              customization={customization}
              onSubmit={onSubmit}
              onError={onError}
              onReady={onReady}
            />
          </div>
        )}
      </>
    );
  };

  return (
    <div className="min-h-screen w-full flex items-center">
      <div className="mx-auto w-full max-w-lg px-4 pt-24 pb-28 sm:pb-24">
        <h1 className="font-heading text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white mb-6">
          Membresía Premium
        </h1>
        <Card variant="glass" className="p-6 text-gray-200 font-poppins">
          <h3 className="text-lg font-semibold text-white mb-2">
            ¡Hola, {user?.realName || user?.userName}!
          </h3>
          <div className="flex items-center gap-2 mb-4">
            <p className="text-[#DAD2C8]">Tu estado actual es:</p>
            <StatusChip
              statusVariant={isPremium ? 'success' : 'neutral'}
              label={user?.type.toUpperCase()}
            />
          </div>

          {renderContent()}
        </Card>
      </div>
    </div>
  );
}
