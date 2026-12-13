import { useEffect, useState } from 'react';
import api from '../services/api';
import FlashcardComponent from '../components/Flashcard';
import CardStatsModal, { type StatsCardInfo } from '../components/CardStatsModal';
import ConfirmModal from '../components/ConfirmModal';
import { useToast } from '../context/ToastContext';
import { PlusCircle, Loader2, Search, X, RefreshCw } from 'lucide-react';
import { getErrorMessage } from '../utils/errorHandler';

const MIN_SEARCH_LENGTH = 3;

const Library = () => {
    const [cards, setCards] = useState([]);
    const [showAddForm, setShowAddForm] = useState(false);
    const [newWord, setNewWord] = useState('');
    const [newExample, setNewExample] = useState('');
    const [newTranslation, setNewTranslation] = useState('');
    const [newExampleTranslation, setNewExampleTranslation] = useState('');
    const [newImageUrl, setNewImageUrl] = useState('');
    const [isPublic, setIsPublic] = useState(false);
    const [loading, setLoading] = useState(false);
    const [imageLoading, setImageLoading] = useState(false);
    const [imagePage, setImagePage] = useState(1);
    const [editingCardId, setEditingCardId] = useState<number | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [activeSearchQuery, setActiveSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [statsCard, setStatsCard] = useState<StatsCardInfo | null>(null);
    const [cardToDelete, setCardToDelete] = useState<any | null>(null);
    const [deleting, setDeleting] = useState(false);
    const { showToast } = useToast();
    const cardsPerPage = 8;

    const handleFetchImage = async (targetPage: number = 1) => {
        const trimmedWord = newWord.trim();
        if (!trimmedWord) {
            showToast('Görsel aramak için önce kelimeyi giriniz.', 'warning');
            return;
        }
        setImageLoading(true);
        try {
            const res = await api.get('/cards/images/search', {
                params: { word: trimmedWord, page: targetPage },
            });
            setNewImageUrl(res.data.image_url || '');
            setImagePage(res.data.page ?? targetPage);
        } catch (e) {
            showToast('Bu kelime için görsel bulunamadı.', 'warning');
        } finally {
            setImageLoading(false);
        }
    };

    const handleNextImage = () => {
        handleFetchImage(imagePage + 1);
    };

    const fetchCards = async (signal?: AbortSignal) => {
        setIsSearching(true);
        try {
            const skip = (currentPage - 1) * cardsPerPage;
            const params: Record<string, string | number> = {
                skip,
                limit: cardsPerPage,
            };
            if (activeSearchQuery) {
                params.q = activeSearchQuery;
            }
            const res = await api.get('/cards', { params, signal });
            setCards(res.data.items);
            setTotalPages(res.data.total_pages);
        } catch (err: any) {
            if (err?.code === 'ERR_CANCELED' || err?.name === 'CanceledError') {
                return;
            }
            console.error(err);
        } finally {
            if (!signal?.aborted) {
                setIsSearching(false);
            }
        }
    };

    useEffect(() => {
        const trimmed = searchQuery.trim();
        const nextQuery = trimmed.length >= MIN_SEARCH_LENGTH ? trimmed : '';

        const timer = setTimeout(() => {
            if (nextQuery !== activeSearchQuery) {
                setActiveSearchQuery(nextQuery);
                setCurrentPage(1);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchQuery, activeSearchQuery]);

    useEffect(() => {
        const controller = new AbortController();
        fetchCards(controller.signal);
        return () => controller.abort();
    }, [currentPage, activeSearchQuery]);

    const handleDeleteCard = (card: any) => {
        setCardToDelete(card);
    };

    const confirmDeleteCard = async () => {
        if (!cardToDelete) return;
        setDeleting(true);
        try {
            await api.delete(`/cards/${cardToDelete.id}`);
            showToast(`"${cardToDelete.word}" kartı silindi.`, 'success');
            setCardToDelete(null);
            fetchCards(); // Re-fetch the current page to ensure correct pagination
        } catch (err: any) {
            showToast(getErrorMessage(err, 'Kart silinirken bir hata oluştu.'), 'error');
        } finally {
            setDeleting(false);
        }
    };

    const handleEditCard = (card: any) => {
        setEditingCardId(card.id);
        setNewWord(card.word);
        setNewExample(card.example_sentence || '');
        setNewTranslation(card.translation);
        setNewExampleTranslation(card.example_translation || '');
        setNewImageUrl(card.image_url || '');
        setIsPublic(card.is_public);
        setShowAddForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleInfo = (card: any) => {
        setStatsCard(card);
    };

    const handleAddCard = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const wasEditing = Boolean(editingCardId);
        try {
            const payload = {
                word: newWord,
                example_sentence: newExample,
                example_translation: newExampleTranslation,
                translation: newTranslation,
                image_url: newImageUrl,
                is_public: isPublic
            };

            if (editingCardId) {
                await api.patch(`/cards/${editingCardId}`, payload);
            } else {
                await api.post('/cards', payload);
            }

            setShowAddForm(false);
            setEditingCardId(null);
            setNewWord('');
            setNewExample('');
            setNewTranslation('');
            setNewExampleTranslation('');
            setNewImageUrl('');
            setIsPublic(false);
            setCurrentPage(1); // Reset to first page to see the new/updated card
            fetchCards();
            showToast(wasEditing ? 'Kart güncellendi.' : 'Yeni kart oluşturuldu.', 'success');
        } catch (err: any) {
            showToast(getErrorMessage(err, 'Kart kaydedilirken bir hata oluştu.'), 'error');
        } finally {
            setLoading(false);
        }
    };

    const currentCards = cards;
    const trimmedSearch = searchQuery.trim();
    const showMinLengthHint = trimmedSearch.length > 0 && trimmedSearch.length < MIN_SEARCH_LENGTH;

    const handleClearSearch = () => {
        setSearchQuery('');
        if (activeSearchQuery) {
            setActiveSearchQuery('');
            setCurrentPage(1);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-800/50 p-6 rounded-2xl border border-gray-700/50 shadow-lg">
                <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400 shrink-0">Kütüphanem</h1>
                <div className="w-full md:max-w-md">
                    <div className="relative flex items-center">
                        <Search size={18} className="absolute left-3.5 text-gray-400 pointer-events-none" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Kelime veya çeviri ara..."
                            aria-label="Kelime veya çeviri ara"
                            maxLength={100}
                            className="w-full bg-gray-900/70 border border-gray-600 rounded-xl py-2.5 pl-10 pr-10 text-white placeholder-gray-400 focus:outline-none focus:border-indigo-500 transition-colors"
                        />
                        {isSearching ? (
                            <Loader2 size={18} className="absolute right-3.5 text-indigo-400 animate-spin" />
                        ) : searchQuery ? (
                            <button
                                type="button"
                                onClick={handleClearSearch}
                                aria-label="Aramayı temizle"
                                className="absolute right-3 text-gray-400 hover:text-white transition-colors"
                            >
                                <X size={18} />
                            </button>
                        ) : null}
                    </div>
                    {showMinLengthHint && (
                        <p className="text-xs text-purple-300/90 mt-1.5 pl-1">
                            Arama yapmak için en az {MIN_SEARCH_LENGTH} harf giriniz.
                        </p>
                    )}
                </div>
                <button
                    onClick={() => {
                        if (showAddForm) {
                            setShowAddForm(false);
                            setEditingCardId(null);
                            setNewWord('');
                            setNewExample('');
                            setNewTranslation('');
                            setNewExampleTranslation('');
                            setNewImageUrl('');
                        } else {
                            setShowAddForm(true);
                        }
                    }}
                    className="w-full md:w-auto flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-indigo-500/30 shrink-0"
                >
                    <PlusCircle size={20} /> {showAddForm ? 'İptal' : 'Yeni Kart Ekle'}
                </button>
            </div>

            {showAddForm && (
                <div className="bg-gray-800/80 backdrop-blur-xl p-6 md:p-8 rounded-2xl border border-indigo-500/30 shadow-2xl animate-in slide-in-from-top-4">
                    <h2 className="text-xl font-bold mb-6 text-indigo-300">{editingCardId ? 'Kartı Düzenle' : 'Yeni Flashcard Oluştur'}</h2>
                    <form onSubmit={handleAddCard} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div className="relative">
                                <label className="block text-gray-300 mb-1 text-sm font-medium">İngilizce Kelime / Kalıp</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        className="w-full bg-gray-900/80 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                                        value={newWord}
                                        onChange={e => {
                                            setNewWord(e.target.value);
                                            setImagePage(1);
                                        }}
                                        required
                                        placeholder="Örn: Serendipity"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleFetchImage(1)}
                                        disabled={imageLoading}
                                        className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 rounded-lg flex items-center justify-center min-w-[100px] shadow-lg disabled:opacity-50 transition-colors shrink-0"
                                    >
                                        {imageLoading ? <Loader2 className="animate-spin" size={20} /> : 'Görsel Bul'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleNextImage}
                                        disabled={imageLoading || !newWord.trim()}
                                        title="Sonraki görseli getir"
                                        aria-label="Sonraki görseli getir"
                                        className="bg-gray-700 hover:bg-indigo-600 text-white px-3 rounded-lg flex items-center justify-center shadow-lg disabled:opacity-50 transition-colors shrink-0"
                                    >
                                        <RefreshCw size={18} className={imageLoading ? 'animate-spin' : ''} />
                                    </button>
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-300 mb-1 text-sm font-medium">Türkçe Çeviri</label>
                                <input type="text" className="w-full bg-gray-900/80 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 transition-colors" value={newTranslation} onChange={e => setNewTranslation(e.target.value)} required placeholder="Örn: Şans eseri bulma" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-gray-300 mb-1 text-sm font-medium">Görsel URL (İsteğe bağlı, Görsel Bul butonuna basarak otomatik doldurabilirsiniz)</label>
                                <div className="flex gap-4 items-center">
                                    <input type="text" className="w-full bg-gray-900/80 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 transition-colors" value={newImageUrl} onChange={e => setNewImageUrl(e.target.value)} placeholder="https://..." />
                                    {newImageUrl && <img src={newImageUrl} alt="Preview" className="w-32 h-32 rounded-xl object-cover border border-gray-600 shadow-md shrink-0" />}
                                </div>
                            </div>
                            <div>
                                <label className="block text-gray-300 mb-1 text-sm font-medium">Örnek Cümle (İsteğe bağlı)</label>
                                <textarea rows={3} className="w-full bg-gray-900/80 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 transition-colors resize-y" value={newExample} onChange={e => setNewExample(e.target.value)} placeholder="Örn: They found each other by pure serendipity."></textarea>
                            </div>
                            <div>
                                <label className="block text-gray-300 mb-1 text-sm font-medium">Örnek Cümle Çevirisi (İsteğe bağlı)</label>
                                <textarea rows={3} className="w-full bg-gray-900/80 border border-gray-600 rounded-lg p-3 text-white focus:outline-none focus:border-indigo-500 transition-colors resize-y" value={newExampleTranslation} onChange={e => setNewExampleTranslation(e.target.value)} placeholder="Örn: Birbirlerini tamamen şans eseri buldular."></textarea>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 bg-gray-900/50 p-3 rounded-lg border border-gray-700 w-fit">
                            <input type="checkbox" id="public" checked={isPublic} onChange={e => setIsPublic(e.target.checked)} className="w-5 h-5 accent-indigo-500 cursor-pointer" />
                            <label htmlFor="public" className="text-gray-300 text-sm cursor-pointer select-none">Herkese Açık Paylaş</label>
                        </div>
                        <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                            <button type="submit" disabled={loading} className="flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white px-6 py-2.5 rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/40 disabled:opacity-50">
                                {loading ? <><Loader2 className="animate-spin" size={18} /> Kaydediliyor...</> : (editingCardId ? 'Güncelle' : 'Oluştur')}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="flex flex-wrap justify-center gap-8">
                {currentCards.map((card: any) => (
                    <div key={card.id} className="w-full sm:w-[320px]">
                        <FlashcardComponent card={card} onDelete={handleDeleteCard} onEdit={handleEditCard} onInfo={handleInfo} />
                    </div>
                ))}
                {cards.length === 0 && !showAddForm && !isSearching && (
                    <div className="w-full py-16 text-center bg-gray-800/30 rounded-2xl border border-gray-700/50 border-dashed space-y-4">
                        {activeSearchQuery ? (
                            <>
                                <p className="text-gray-300 text-lg">
                                    &ldquo;<span className="text-indigo-400 font-semibold">{activeSearchQuery}</span>&rdquo; için eşleşen kart bulunamadı.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleClearSearch}
                                    className="px-4 py-2 rounded-xl bg-gray-700/80 hover:bg-indigo-600 text-gray-200 hover:text-white text-sm font-medium transition-colors"
                                >
                                    Aramayı Temizle
                                </button>
                            </>
                        ) : (
                            <p className="text-gray-400 text-lg">Henüz hiç kartınız yok. Hemen &ldquo;Yeni Kart Ekle&rdquo; butonuna tıklayarak ilk kartınızı oluşturun!</p>
                        )}
                    </div>
                )}
            </div>

            {totalPages > 1 && (
                <div className="flex flex-wrap justify-center items-center gap-2 mt-12 mb-8">
                    <button
                        onClick={() => {
                            setCurrentPage(1);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        disabled={currentPage === 1}
                        className="px-3 py-1.5 md:px-4 md:py-2 text-sm md:text-base rounded-xl bg-gray-800/80 border border-gray-700 text-gray-300 hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-50 disabled:hover:bg-gray-800/80 disabled:hover:text-gray-300"
                    >
                        İlk Sayfa
                    </button>
                    <div className="flex gap-1 justify-center">
                        {(() => {
                            const maxPagesToShow = 5;
                            let startPage = Math.max(1, currentPage - Math.floor(maxPagesToShow / 2));
                            let endPage = startPage + maxPagesToShow - 1;

                            if (endPage > totalPages) {
                                endPage = totalPages;
                                startPage = Math.max(1, endPage - maxPagesToShow + 1);
                            }

                            const pages = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);

                            return pages.map(page => (
                                <button
                                    key={page}
                                    onClick={() => {
                                        setCurrentPage(page);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className={`w-8 h-8 md:w-10 md:h-10 text-sm md:text-base rounded-xl flex items-center justify-center transition-all ${currentPage === page
                                        ? 'bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-500/30'
                                        : 'bg-gray-800/80 border border-gray-700 text-gray-300 hover:bg-gray-700'
                                        }`}
                                >
                                    {page}
                                </button>
                            ));
                        })()}
                    </div>
                    <button
                        onClick={() => {
                            setCurrentPage(totalPages);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1.5 md:px-4 md:py-2 text-sm md:text-base rounded-xl bg-gray-800/80 border border-gray-700 text-gray-300 hover:bg-indigo-600 hover:text-white transition-all disabled:opacity-50 disabled:hover:bg-gray-800/80 disabled:hover:text-gray-300"
                    >
                        Son Sayfa
                    </button>
                </div>
            )}

            <CardStatsModal card={statsCard} onClose={() => setStatsCard(null)} />

            <ConfirmModal
                isOpen={Boolean(cardToDelete)}
                title="Kartı Sil"
                highlightText={cardToDelete?.word}
                description="kartını kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz."
                confirmLabel="Kartı Sil"
                cancelLabel="İptal"
                loading={deleting}
                onConfirm={confirmDeleteCard}
                onCancel={() => {
                    if (!deleting) setCardToDelete(null);
                }}
            />
        </div>
    );
};

export default Library;
