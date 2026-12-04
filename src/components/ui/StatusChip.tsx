import Chip, { type ChipProps } from '@mui/material/Chip';

export type StatusVariant =
  | 'default'
  | 'neutral'
  | 'success'
  | 'error'
  | 'warning';

const VARIANT_COLOR_MAP: Record<StatusVariant, ChipProps['color']> = {
  default: 'info',
  neutral: 'default',
  success: 'success',
  error: 'error',
  warning: 'warning',
};

interface StatusChipProps extends Omit<ChipProps, 'color' | 'variant'> {
  readonly statusVariant?: StatusVariant;
}

export function StatusChip({
  statusVariant = 'default',
  size = 'small',
  ...props
}: Readonly<StatusChipProps>) {
  return (
    <Chip
      size={size}
      variant="outlined"
      color={VARIANT_COLOR_MAP[statusVariant]}
      {...props}
    />
  );
}
