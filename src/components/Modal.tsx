import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    subtitle?: string;
    icon?: ReactNode;
    children: ReactNode;
    disableClose?: boolean;
    maxWidthClass?: string;
}

const Modal = ({
    isOpen,
    onClose,
    title,
    subtitle,
    icon,
    children,
    disableClose = false,
    maxWidthClass = 'max-w-md',
}: ModalProps) => {
    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !disableClose) {
                onClose();
            }
        };

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose, disableClose]);

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby={title ? 'modal-title' : undefined}
        >
            <div
                className="fixed inset-0 bg-black/70 backdrop-blur-sm animate-modal-backdrop"
                onClick={() => {
                    if (!disableClose) onClose();
                }}
            />

            <div
                className={`relative z-10 w-full ${maxWidthClass} bg-gray-900/95 border border-gray-700/80 rounded-2xl shadow-2xl shadow-black/60 overflow-hidden animate-modal-panel`}
                onClick={(e) => e.stopPropagation()}
            >
                {(title || !disableClose) && (
                    <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-gray-800">
                        <div className="flex items-center gap-3 min-w-0">
                            {icon && <div className="shrink-0">{icon}</div>}
                            <div className="min-w-0">
                                {title && (
                                    <h3 id="modal-title" className="text-lg font-bold text-white truncate">
                                        {title}
                                    </h3>
                                )}
                                {subtitle && (
                                    <p className="text-xs text-gray-400 mt-0.5 truncate">{subtitle}</p>
                                )}
                            </div>
                        </div>
                        {!disableClose && (
                            <button
                                type="button"
                                onClick={onClose}
                                aria-label="Kapat"
                                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors shrink-0"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        )}
                    </div>
                )}

                <div className="p-6">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
