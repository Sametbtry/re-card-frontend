import { useEffect, useRef, useState } from 'react';
import api from '../services/api';
import FlashcardComponent from '../components/Flashcard';
import { useToast } from '../context/ToastContext';
import { Loader2, CheckCircle2 } from 'lucide-react';

interface ReviewCard {
    id: number;
    word: string;
    example_sentence?: string;
    example_translation?: string;
    translation: string;
    image_url?: string;
}

const Review = () => {
    const [dueCards, setDueCards] = useState<ReviewCard[]>([]);
    const [currentCardIndex, setCurrentCardIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const [pendingCount, setPendingCount] = useState(0);
    const submittedIndicesRef = useRef<Set<number>>(new Set());
    const { showToast } = useToast();

    useEffect(() => {
        const fetchDueCards = async () => {
            try {
                const res = await api.get('/reviews/due');
                setDueCards(res.data);
            } catch (err) {
                console.error(err);
                showToast('Tekrar kartları yüklenemedi.', 'error');
            } finally {
                setLoading(false);
            }
        };
        fetchDueCards();
    }, [showToast]);

    const handleReview = (grade: number) => {
        const indexToSubmit = currentCardIndex;
        const cardToSubmit = dueCards[indexToSubmit];
        if (!cardToSubmit || submittedIndicesRef.current.has(indexToSubmit)) {
            return;
        }

        submittedIndicesRef.current.add(indexToSubmit);
        setCurrentCardIndex(prev => prev + 1);
        setPendingCount(prev => prev + 1);

        api.put('/reviews', { card_id: cardToSubmit.id, grade })
            .catch((err) => {
                console.error('Failed to submit review', err);
                setDueCards(prev => [...prev, cardToSubmit]);
                showToast(`"${cardToSubmit.word}" kartının tekrarı kaydedilemedi, oturum sonuna eklendi.`, 'error', 5000);
            })
            .finally(() => {
                setPendingCount(prev => Math.max(0, prev - 1));
            });
    };

    if (loading) {
        return <div className="flex justify-center items-center min-h-[60vh]"><Loader2 className="animate-spin text-indigo-500 w-12 h-12" /></div>;
    }

    if (currentCardIndex >= dueCards.length) {
        if (pendingCount > 0) {
            return (
                <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4">
                    <Loader2 className="animate-spin text-indigo-500 w-12 h-12" />
                    <p className="text-lg text-gray-400">Son tekrarlar kaydediliyor...</p>
                </div>
            );
        }

        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-in zoom-in duration-500">
                <CheckCircle2 className="w-24 h-24 text-green-500 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-600">Tebrikler!</h1>
                <p className="text-xl text-gray-400">Bugün için çalışılması gereken tüm kartları bitirdiniz.</p>
            </div>
        );
    }

    const currentCard = dueCards[currentCardIndex];

    return (
        <div className="max-w-2xl mx-auto py-8">
            <div className="flex justify-between items-center gap-8 mb-8">
                <h1 className="text-2xl font-bold text-gray-200 whitespace-nowrap">Günün Tekrarı</h1>
                <div className="bg-indigo-900/50 text-indigo-300 font-medium px-4 py-1.5 rounded-full border border-indigo-700/50 whitespace-nowrap shrink-0">
                    Kart: {currentCardIndex + 1} / {dueCards.length}
                </div>
            </div>

            <div className="animate-card-enter" key={`${currentCard.id}-${currentCardIndex}`}>
                <FlashcardComponent
                    card={currentCard}
                    showControls={true}
                    onReview={handleReview}
                    large={true}
                />
            </div>
        </div>
    );
};

export default Review;
