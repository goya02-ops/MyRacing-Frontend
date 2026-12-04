import React from 'react';

export type ToastVariant =
  | 'info'
  | 'success'
  | 'warning'
  | 'error'
  | 'loading'
  | 'default';

export interface ToastInput {
  id?: string;
  variant?: ToastVariant;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: {
    label: string;
    altText: string;
    onClick: () => void | Promise<void>;
  };
  disableDismiss?: boolean;
  duration?: number;
}

export interface ToasterToast extends ToastInput {
  id: string;
  open: boolean;
}

const TOAST_LIMIT = 4;

let count = 0;

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

let memoryToasts: ToasterToast[] = [];
const listeners = new Set<(toasts: ToasterToast[]) => void>();

function notify() {
  for (const listener of listeners) {
    listener(memoryToasts);
  }
}

export function dismissToast(toastId?: string) {
  if (toastId === undefined) {
    memoryToasts = [];
  } else {
    memoryToasts = memoryToasts.filter((t) => t.id !== toastId);
  }
  notify();
}

export function toast(input: ToastInput) {
  const id = input.id ?? genId();
  const next: ToasterToast = {
    ...input,
    id,
    open: true,
  };

  memoryToasts = [
    next,
    ...memoryToasts.filter((existing) => existing.id !== id),
  ].slice(0, TOAST_LIMIT);
  notify();

  return {
    id,
    dismiss: () => dismissToast(id),
    update: (patch: Partial<ToastInput>) => {
      memoryToasts = memoryToasts.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      );
      notify();
    },
  };
}

export function useToast() {
  const [toasts, setToasts] = React.useState<ToasterToast[]>(memoryToasts);

  React.useEffect(() => {
    listeners.add(setToasts);
    return () => {
      listeners.delete(setToasts);
    };
  }, []);

  return {
    toasts,
    toast,
    dismiss: dismissToast,
  };
}
