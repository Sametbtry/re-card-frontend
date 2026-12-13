import { useEffect, useState } from 'react';
import {
    BarChart3,
    Calendar,
    Clock,
    RotateCcw,
    Repeat,
    GraduationCap,
    BookOpen,
    Sparkles,
    Loader2,
} from 'lucide-react';
import api from '../services/api';
import Modal from './Modal';

export interface StatsCardInfo {
    id: number;
    word: string;
    translation?: string;
    created_at?: string;
}

interface ProgressData {
    status: string;
    iterations: number;
    interval: number;
    ease_factor: number;
    last_reviewed_at: string | null;
    next_review_date: string;
}

interface CardStatsModalProps {
    card: StatsCardInfo | null;
    onClose: () => void;
}

const formatDate = (dateStr?: string | null, fallback = 'Belirtilmedi') => {
    if (!dateStr) return fallback;
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return fallback;
    return date.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
};

const CardStatsModal = ({ card, onClose }: CardStatsModalProps) => {
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState<ProgressData | null>(null);
    const [notStudied, setNotStudied] = useState(false);

    useEffect(() => {
        if (!card) return;

        let cancelled = false;
        setLoading(true);
        setProgress(null);
        setNotStudied(false);

        api.get(`/reviews/progress/${card.id}`)
            .then((res) => {
                if (!cancelled) {
                    setProgress(res.data);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setNotStudied(true);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [card]);

    const statusBadge = () => {
        if (notStudied || !progress) {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-gray-800 text-gray-300 border border-gray-700">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                    Henüz Çalışılmadı
                </span>
            );
        }
        if (progress.status === 'mastered') {
            return (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    <GraduationCap className="w-3.5 h-3.5" />
                    Öğrenilmiş Kart
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                <BookOpen className="w-3.5 h-3.5" />
                Çalışılıyor
            </span>
        );
    };

    return (
        <Modal
            isOpen={Boolean(card)}
            onClose={onClose}
            title={card?.word || 'Kart İstatistikleri'}
            subtitle={card?.translation}
            icon={
                <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400">
                    <BarChart3 className="w-5 h-5" />
                </div>
            }
        >
            {loading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-3 text-gray-400">
                    <Loader2 className="w-8 h-8 animate-spin text-indigo-400" />
                    <span className="text-sm">İstatistikler yükleniyor...</span>
                </div>
            ) : (
                <div className="space-y-4">
                    <div className="flex items-center justify-between bg-gray-800/60 border border-gray-700/60 rounded-xl px-4 py-3">
                        <span className="text-sm text-gray-400">Durum</span>
                        {statusBadge()}
                    </div>

                    <div className="bg-gray-800/40 border border-gray-700/60 rounded-xl divide-y divide-gray-800">
                        <div className="flex items-center justify-between px-4 py-3 text-sm">
                            <span className="flex items-center gap-2 text-gray-400">
                                <Calendar className="w-4 h-4 text-indigo-400" />
                                Eklenme Tarihi
                            </span>
                            <span className="text-gray-100 font-medium">
                                {formatDate(card?.created_at)}
                            </span>
                        </div>

                        {progress && !notStudied ? (
                            <>
                                <div className="flex items-center justify-between px-4 py-3 text-sm">
                                    <span className="flex items-center gap-2 text-gray-400">
                                        <RotateCcw className="w-4 h-4 text-indigo-400" />
                                        Son Tekrar
                                    </span>
                                    <span className="text-gray-100 font-medium">
                                        {formatDate(progress.last_reviewed_at, 'Hiç tekrar edilmedi')}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between px-4 py-3 text-sm">
                                    <span className="flex items-center gap-2 text-gray-400">
                                        <Clock className="w-4 h-4 text-purple-400" />
                                        Sonraki Tekrar
                                    </span>
                                    <span className="text-gray-100 font-medium">
                                        {formatDate(progress.next_review_date)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between px-4 py-3 text-sm">
                                    <span className="flex items-center gap-2 text-gray-400">
                                        <Repeat className="w-4 h-4 text-emerald-400" />
                                        Tekrar Sayısı / Aralık
                                    </span>
                                    <span className="text-gray-100 font-medium">
                                        {progress.iterations} tekrar · {progress.interval} gün
                                    </span>
                                </div>
                            </>
                        ) : (
                            <div className="px-4 py-4 text-sm text-gray-400 text-center">
                                Henüz bu kartı çalışmadınız. Tekrar ekranından ilk çalışmanızı yapabilirsiniz.
                            </div>
                        )}
                    </div>

                    <div className="flex justify-end pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2 rounded-xl bg-gray-800 hover:bg-gray-700 border border-gray-700 text-gray-200 text-sm font-semibold transition-colors"
                        >
                            Kapat
                        </button>
                    </div>
                </div>
            )}
        </Modal>
    );
};

export default CardStatsModal;
