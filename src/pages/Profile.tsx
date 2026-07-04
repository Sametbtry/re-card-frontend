import { useState, useEffect } from 'react';
import { User, LayoutDashboard, BookOpen, GraduationCap } from 'lucide-react';
import api from '../services/api';

interface UserProfile {
    username: string;
    total_cards_count: number;
    studied_cards_count: number;
    learned_cards_count: number;
}

const Profile = () => {
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const res = await api.get('/users/me/stats');
            setProfile(res.data);
        } catch (err) {
            console.error("Failed to fetch profile", err);
        } finally {
            setLoading(false);
        }
    };

    const handleMessage = (msg: string, isError: boolean = false) => {
        if (isError) {
            setError(msg);
            setMessage('');
        } else {
            setMessage(msg);
            setError('');
        }
        setTimeout(() => {
            setMessage('');
            setError('');
        }, 5000);
    };

    return (
        <div className="flex flex-col items-center py-10 w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-gray-800 border border-gray-700 rounded-2xl w-full max-w-lg p-6 md:p-8 shadow-2xl">
                <h2 className="text-3xl font-bold pb-2 mb-6 text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400 flex items-center gap-3">
                    <User size={32} className="text-indigo-400" /> Profilim
                </h2>

                {message && <div className="bg-green-500/20 text-green-300 p-3 rounded-lg mb-6 text-sm border border-green-500/30">{message}</div>}
                {error && <div className="bg-red-500/20 text-red-300 p-3 rounded-lg mb-6 text-sm border border-red-500/30">{error}</div>}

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
                                <span className="font-medium">Öğrenilen Kart:</span>
                                <span className="text-white ml-auto font-bold">{profile.learned_cards_count}</span>
                            </div>
                            <div className="flex items-center gap-3 text-gray-300">
                                <LayoutDashboard size={18} className="text-indigo-400" />
                                <span className="font-medium">Toplam Kart:</span>
                                <span className="text-white ml-auto font-bold">{profile.total_cards_count}</span>
                            </div>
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
