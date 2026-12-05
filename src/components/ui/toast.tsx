"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  CircleCheck,
  CircleExclamationPoint,
  Info,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type ToastVariant = "default" | "success" | "error";

type ToastOptions = {
  title: string;
  description?: string;
  variant?: ToastVariant;
};

type ToastItem = ToastOptions & {
  id: string;
  variant: ToastVariant;
};

type ToastContextValue = {
  showToast: (options: ToastOptions) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const variantStyles: Record<ToastVariant, string> = {
  default: "border-line bg-paper-50",
  success: "border-emerald-300 bg-emerald-50",
  error: "border-rose-300 bg-rose-50",
};

const variantIconStyles: Record<ToastVariant, string> = {
  default: "bg-[#f5ead0] text-rarity-5-deep",
  success: "bg-emerald-100 text-emerald-700",
  error: "bg-rose-100 text-rose-700",
};

function ToastIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") {
    return <CircleCheck aria-hidden className="size-4" />;
  }

  if (variant === "error") {
    return <CircleExclamationPoint aria-hidden className="size-4" />;
  }

  return <Info aria-hidden className="size-4" />;
}

function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const dismissToast = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }

    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback(
    ({ title, description, variant = "default" }: ToastOptions) => {
      const id = crypto.randomUUID();
      const toast: ToastItem = { id, title, description, variant };

      setToasts((current) => [...current.slice(-2), toast]);

      const timer = setTimeout(() => {
        dismissToast(id);
      }, 4800);

      timers.current.set(id, timer);
    },
    [dismissToast],
  );

  useEffect(() => {
    const activeTimers = timers.current;

    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer));
      activeTimers.clear();
    };
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-label="Notifikasi"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex flex-col items-center gap-2 px-4 sm:bottom-8"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "toast-anim pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border p-4 text-ink-900 shadow-[0_24px_80px_-24px_rgba(53,40,20,0.45)] sm:w-auto sm:min-w-80",
              variantStyles[toast.variant],
            )}
          >
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full",
                variantIconStyles[toast.variant],
              )}
            >
              <ToastIcon variant={toast.variant} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">{toast.title}</p>
              {toast.description ? (
                <p className="mt-1 text-xs leading-5 text-ink-500">
                  {toast.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="flex size-7 shrink-0 items-center justify-center rounded-full text-ink-500 transition-colors hover:bg-ink-900/5 hover:text-ink-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a45c]"
            >
              <X aria-hidden className="size-3.5" />
              <span className="sr-only">Tutup notifikasi</span>
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast harus digunakan di dalam ToastProvider");
  }

  return context;
}

export { ToastProvider, useToast, type ToastOptions, type ToastVariant };
