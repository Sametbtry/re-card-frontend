import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';
import Modal from './Modal';

interface ConfirmModalProps {
    isOpen: boolean;
    title: string;
    description: string;
    highlightText?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

const ConfirmModal = ({
    isOpen,
    title,
    description,
    highlightText,
    confirmLabel = 'Sil',
    cancelLabel = 'İptal',
    loading = false,
    onConfirm,
    onCancel,
}: ConfirmModalProps) => {
    return (
        <Modal
            isOpen={isOpen}
            onClose={onCancel}
            title={title}
            disableClose={loading}
            icon={
                <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/30 text-red-400">
                    <AlertTriangle className="w-5 h-5" />
                </div>
            }
        >
            <div className="space-y-6">
                <p className="text-sm text-gray-300 leading-relaxed">
                    {highlightText && (
                        <span className="font-semibold text-white">&ldquo;{highlightText}&rdquo; </span>
                    )}
                    {description}
                </p>

                <div className="flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="px-4 py-2.5 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 text-sm font-medium transition-colors disabled:opacity-50"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold shadow-lg shadow-red-600/30 transition-all disabled:opacity-60"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Siliniyor...
                            </>
                        ) : (
                            <>
                                <Trash2 className="w-4 h-4" />
                                {confirmLabel}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </Modal>
    );
};

export default ConfirmModal;
