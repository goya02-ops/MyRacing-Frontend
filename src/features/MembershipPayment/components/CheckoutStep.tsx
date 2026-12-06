import { Payment } from '@mercadopago/sdk-react';
import type { ComponentProps } from 'react';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import { RiArrowLeftLine } from '@remixicon/react';

type PaymentProps = ComponentProps<typeof Payment>;

interface CheckoutStepProps {
  readonly price?: number;
  readonly initialization: PaymentProps['initialization'];
  readonly customization: PaymentProps['customization'];
  readonly onSubmit: PaymentProps['onSubmit'];
  readonly onError: PaymentProps['onError'];
  readonly onReady: PaymentProps['onReady'];
  readonly onBack: () => void;
}

export function CheckoutStep({
  price,
  initialization,
  customization,
  onSubmit,
  onError,
  onReady,
  onBack,
}: Readonly<CheckoutStepProps>) {
  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="mb-4 flex items-center justify-between gap-3">
        <Button
          variant="text"
          startIcon={<RiArrowLeftLine size={18} />}
          onClick={onBack}
          sx={{ color: '#DAD2C8' }}
        >
          Volver a planes
        </Button>

        {price !== undefined && (
          <span className="rounded-full border border-[#F6BB20]/40 bg-[#F6BB20]/10 px-3 py-1 font-poppins text-xs font-medium text-[#F6BB20]">
            PREMIUM · ${price} · Pago único
          </span>
        )}
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#0B0D12] p-6 text-gray-200 font-poppins">
        <h1 className="font-poppins text-xl sm:text-2xl font-semibold text-white mb-1">
          Completá tu pago
        </h1>
        <p className="text-sm text-[#DAD2C8]/70 mb-4">
          Elegí tu medio de pago para activar tu acceso Premium al instante.
        </p>

        <Divider sx={{ mb: 3 }} />

        <div className="w-full flex justify-center" id="wallet_container">
          <Payment
            initialization={initialization}
            customization={customization}
            onSubmit={onSubmit}
            onError={onError}
            onReady={onReady}
          />
        </div>
      </div>
    </div>
  );
}
