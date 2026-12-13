import { useState, useEffect } from 'react';
import { User, LayoutDashboard, BookOpen, GraduationCap, Mail } from 'lucide-react';
import api from '../services/api';
import { getErrorMessage } from '../utils/errorHandler';
import { EMAIL_ERROR_MESSAGE, isValidEmail } from '../utils/validation';

interface UserProfile {
    username: string;
    email: string | null;
    total_cards_count: number;
    studied_cards_count: number;
    learned_cards_count: number;
}

const Profile = () => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);
    const [emailInput, setEmailInput] = useState('');
    const [savingEmail, setSavingEmail] = useState(false);
    const [emailError, setEmailError] = useState('');
    const [emailSuccess, setEmailSuccess] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const res = await api.get('/users/me/stats');
            setProfile(res.data);
            setEmailInput(res.data.email || '');
        } catch (err) {
            console.error("Failed to fetch profile", err);
        } finally {
            setLoading(false);
        }
    };

    const submitEmailUpdate = async (nextEmail: string | null) => {
        setEmailError('');
        setEmailSuccess('');

        if (nextEmail && !isValidEmail(nextEmail)) {
            setEmailError(EMAIL_ERROR_MESSAGE);
            return;
        }

        setSavingEmail(true);
        try {
            const res = await api.patch('/users/me/email', { email: nextEmail });
            const updatedEmail: string | null = res.data.email ?? null;
            setProfile((prev) => (prev ? { ...prev, email: updatedEmail } : prev));
            setEmailInput(updatedEmail || '');
            setEmailSuccess(
                updatedEmail
                    ? 'E-posta adresiniz güncellendi. Günlük hatırlatmalar bu adrese gönderilecektir.'
                    : 'E-posta adresiniz kaldırıldı.'
            );
        } catch (err: any) {
            setEmailError(getErrorMessage(err, 'E-posta güncellenemedi.'));
        } finally {
            setSavingEmail(false);
        }
    };

    const handleEmailSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmed = emailInput.trim();
        await submitEmailUpdate(trimmed || null);
    };

    const handleEmailRemove = async () => {
        await submitEmailUpdate(null);
    };

    const hasEmailChanged =
        (emailInput.trim().toLowerCase() || null) !== (profile?.email?.toLowerCase() || null);

    return (
        <div className="flex flex-col items-center py-10 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-gray-800 border border-gray-700 rounded-2xl w-full max-w-lg p-6 md:p-8 shadow-2xl">
                <h2 className="text-3xl font-bold pb-2 mb-6 text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center gap-3">
                    <User size={32} className="text-indigo-400" /> Profilim
                </h2>

                {loading ? (
                    <div className="text-center text-gray-400 py-12">Yükleniyor...</div>
                ) : profile ? (
                    <div className="space-y-6">
                        <div className="space-y-4 bg-gray-900/50 p-5 rounded-xl border border-gray-700">
                            <div className="flex items-center gap-3 text-gray-300 pb-3 border-b border-gray-700/50">
                                <User size={20} className="text-indigo-400" />
                                <span className="font-medium text-lg">Kullanıcı Adı:</span>
                                <span className="text-white ml-auto text-lg">{profile.username}</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-300">
                                <BookOpen size={18} className="text-indigo-400" />
                                <span className="font-medium">Çalışılan Kart:</span>
                                <span className="text-white ml-auto font-bold">{profile.studied_cards_count}</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-300">
                                <GraduationCap size={18} className="text-indigo-400" />
                                <span className="font-medium">Öğrenilmiş Kart:</span>
                                <span className="text-white ml-auto font-bold">{profile.learned_cards_count}</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-300">
                                <LayoutDashboard size={18} className="text-indigo-400" />
                                <span className="font-medium">Toplam Kart:</span>
                                <span className="text-white ml-auto font-bold">{profile.total_cards_count}</span>
                            </div>
                        </div>

                        <div className="bg-gray-900/50 p-5 rounded-xl border border-gray-700 space-y-4">
                            <div className="flex items-center gap-2 text-gray-200 font-semibold">
                                <Mail size={18} className="text-indigo-400" />
                                <span>Günlük Hatırlatıcı E-posta</span>
                            </div>
                            <p className="text-sm text-gray-400">
                                {profile.email
                                    ? 'Tekrar zamanı gelen kartlarınız için günlük hatırlatmalar aşağıdaki e-posta adresine gönderilir.'
                                    : 'Günlük kart tekrar hatırlatmaları almak için e-posta adresinizi ekleyin.'}
                            </p>

                            {emailError && (
                                <div className="bg-red-500/20 border border-red-500/30 text-red-300 p-3 rounded-lg text-sm">
                                    {emailError}
                                </div>
                            )}
                            {emailSuccess && (
                                <div className="bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 p-3 rounded-lg text-sm">
                                    {emailSuccess}
                                </div>
                            )}

                            <form onSubmit={handleEmailSubmit} className="space-y-3" noValidate>
                                <input
                                    type="email"
                                    placeholder="email@example.com"
                                    className="w-full bg-gray-800/80 border border-gray-600 rounded-lg p-3 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500 transition-colors"
                                    value={emailInput}
                                    onChange={(e) => {
                                        setEmailInput(e.target.value);
                                        if (emailError) setEmailError('');
                                        if (emailSuccess) setEmailSuccess('');
                                    }}
                                    disabled={savingEmail}
                                />
                                <div className="flex items-center gap-3">
                                    <button
                                        type="submit"
                                        disabled={savingEmail || !hasEmailChanged}
                                        className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-2.5 px-4 rounded-lg shadow hover:from-indigo-500 hover:to-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {savingEmail
                                            ? 'Kaydediliyor...'
                                            : profile.email
                                            ? 'Güncelle'
                                            : 'E-posta Ekle'}
                                    </button>
                                    {profile.email && (
                                        <button
                                            type="button"
                                            onClick={handleEmailRemove}
                                            disabled={savingEmail}
                                            className="px-4 py-2.5 rounded-lg border border-gray-600 text-gray-300 hover:text-red-300 hover:border-red-500/50 hover:bg-red-500/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                                        >
                                            Kaldır
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                ) : (
                    <div className="text-center text-red-400 py-12">Profil bilgileri alınamadı.</div>
                )}
            </div>
        </div>
    );
};

export default Profile;
