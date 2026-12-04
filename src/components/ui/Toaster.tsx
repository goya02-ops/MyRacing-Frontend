import Alert, { type AlertColor } from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Button from '@mui/material/Button';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import { dismissToast, useToast, type ToastVariant } from './useToast.ts';

const VARIANT_SEVERITY: Record<ToastVariant, AlertColor> = {
  success: 'success',
  error: 'error',
  warning: 'warning',
  info: 'info',
  loading: 'info',
  default: 'info',
};

export function Toaster() {
  const { toasts } = useToast();
  const activeToasts = toasts.filter((item) => item.open);

  if (activeToasts.length === 0) {
    return null;
  }

  return (
    <Snackbar
      open
      anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      autoHideDuration={activeToasts[0]?.duration ?? 6000}
      onClose={(_event, reason) => {
        if (reason === 'clickaway') return;
        dismissToast(activeToasts[0]?.id);
      }}
    >
      <Stack spacing={1} sx={{ maxWidth: 420 }}>
        {activeToasts.map((item) => (
          <Alert
            key={item.id}
            variant="filled"
            severity={VARIANT_SEVERITY[item.variant ?? 'default']}
            onClose={item.disableDismiss ? undefined : () => dismissToast(item.id)}
            action={
              item.action ? (
                <Button
                  color="inherit"
                  size="small"
                  onClick={() => void item.action?.onClick()}
                >
                  {item.action.label}
                </Button>
              ) : undefined
            }
          >
            {item.title && <AlertTitle>{item.title}</AlertTitle>}
            {item.description && <div>{item.description}</div>}
          </Alert>
        ))}
      </Stack>
    </Snackbar>
  );
}
