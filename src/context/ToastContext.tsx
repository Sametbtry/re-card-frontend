import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
    id: number;
    message: string;
    type: ToastType;
}

interface ToastContextValue {
    showToast: (message: string, type?: ToastType, durationMs?: number) => void;
    dismissToast: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

const TOAST_STYLES: Record<ToastType, { container: string; icon: typeof CheckCircle2; iconClass: string }> = {
    success: {
        container: 'bg-gray-900/95 border-emerald-500/40 text-emerald-100 shadow-emerald-950/50',
        icon: CheckCircle2,
        iconClass: 'text-emerald-400',
    },
    error: {
        container: 'bg-gray-900/95 border-red-500/40 text-red-100 shadow-red-950/50',
        icon: AlertCircle,
        iconClass: 'text-red-400',
    },
    warning: {
        container: 'bg-gray-900/95 border-amber-500/40 text-amber-100 shadow-amber-950/50',
        icon: AlertTriangle,
        iconClass: 'text-amber-400',
    },
    info: {
        container: 'bg-gray-900/95 border-indigo-500/40 text-indigo-100 shadow-indigo-950/50',
        icon: Info,
        iconClass: 'text-indigo-400',
    },
};

export const ToastProvider = ({ children }: { children: ReactNode }) => {
    const [toasts, setToasts] = useState<ToastItem[]>([]);

    const dismissToast = useCallback((id: number) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback(
        (message: string, type: ToastType = 'info', durationMs = 4000) => {
            const id = Date.now() + Math.floor(Math.random() * 10000);
            setToasts((prev) => [...prev.slice(-3), { id, message, type }]);

            if (durationMs > 0) {
                setTimeout(() => {
                    setToasts((prev) => prev.filter((t) => t.id !== id));
                }, durationMs);
            }
        },
        []
    );

    return (
        <ToastContext.Provider value={{ showToast, dismissToast }}>
            {children}
            <div
                aria-live="polite"
                aria-atomic="true"
                className="fixed bottom-4 right-4 left-4 sm:left-auto z-[100] flex flex-col gap-2.5 sm:w-96 pointer-events-none"
            >
                {toasts.map((toast) => {
                    const style = TOAST_STYLES[toast.type];
                    const Icon = style.icon;
                    return (
                        <div
                            key={toast.id}
                            role={toast.type === 'error' ? 'alert' : 'status'}
                            className={`pointer-events-auto animate-toast-in flex items-start gap-3 px-4 py-3.5 rounded-xl border backdrop-blur-xl shadow-2xl ${style.container}`}
                        >
                            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${style.iconClass}`} />
                            <p className="text-sm font-medium leading-snug flex-1">{toast.message}</p>
                            <button
                                type="button"
                                onClick={() => dismissToast(toast.id)}
                                aria-label="Bildirimi kapat"
                                className="text-gray-400 hover:text-white transition-colors shrink-0 p-0.5 rounded-md hover:bg-white/10"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
};

export const useToast = (): ToastContextValue => {
    const ctx = useContext(ToastContext);
    if (!ctx) {
        throw new Error('useToast must be used within a ToastProvider');
    }
    return ctx;
};
