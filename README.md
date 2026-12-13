# Re-Card — Frontend

**Re-Card**, Aralıklı Tekrar (**SRS — Spaced Repetition System**) tabanlı, İngilizce kelime öğrenmeye yönelik geliştirilmiş tam yığın (full-stack) bir **Progressive Web App (PWA)** uygulamasıdır. Bu depo, uygulamanın **React** tabanlı istemci (frontend) tarafını içerir.

- 🌐 **Uygulama:** [re-card.app](https://re-card.app)
- 🔌 **Backend API:** `https://api.re-card.app/api/v2`

---

## 🛠️ Teknoloji Yığını

| Alan | Teknoloji |
| --- | --- |
| UI Kütüphanesi | **React 19** |
| Dil | **TypeScript** |
| Build Aracı | **Vite 8** |
| Stil | **Tailwind CSS v4** |
| Yönlendirme | **React Router v7** |
| HTTP İstemcisi | **Axios** |
| İkonlar | **Lucide React** |
| PWA | **vite-plugin-pwa** |
| Barındırma | **Vercel** |

---

## 🏛️ Mimari ve Proje Yapısı

Bileşen tabanlı (component-based) bir mimariyle modülerlik ve yeniden kullanılabilirlik hedeflenmiştir:

```text
frontend/
├── public/               # Statik dosyalar, PWA ikonları
├── src/
│   ├── components/       # Flashcard, Navbar, Modal, ConfirmModal, CardStatsModal
│   ├── context/          # AuthContext (oturum), ToastContext (bildirimler)
│   ├── pages/            # Home, Login, Register, Library, Review, Profile
│   ├── services/         # Axios yapılandırması ve API çağrıları
│   ├── utils/            # Hata yönetimi ve form doğrulama yardımcıları
│   ├── App.tsx           # Rotalar ve provider sarmalayıcıları
│   └── main.tsx          # Uygulama giriş noktası
├── vite.config.ts        # Vite, Tailwind ve PWA eklenti yapılandırması
└── package.json
```

### Sayfalar

| Rota | Sayfa | Açıklama |
| --- | --- | --- |
| `/` | Home | Karşılama ve genel bakış |
| `/login` | Login | JWT tabanlı giriş |
| `/register` | Register | Kayıt (opsiyonel e-posta ile) |
| `/library` | Library | Kart yönetimi, herkese açık kartlar ve akıllı arama |
| `/review` | Review | SRS tabanlı kart tekrar ekranı |
| `/profile` | Profile | İstatistikler ve hatırlatıcı e-posta ayarı |

---

## 🚀 Temel Özellikler

### 👤 Kullanıcı Yönetimi ve Profil
- Kayıt sırasında **opsiyonel e-posta** girişi ve JWT tabanlı oturum yönetimi (`AuthContext`).
- Profilde **çalışılan / öğrenilmiş / toplam kart** istatistikleri.
- **Günlük hatırlatıcı e-posta** adresini güncelleme.

### 📚 Kütüphane, Pexels ve Akıllı Arama
- Kart ekleme, düzenleme, silme ve **herkese açık kartları keşfetme**.
- **Pexels** entegrasyonu ile kelimeye otomatik görsel bulma ve **sonraki görsele geçiş**.
- Hem İngilizce kelimede hem Türkçe çeviride **yazım hatası ve aksan toleranslı arama**.

### 🧠 Akıllı Tekrar (SRS) Arayüzü
- Backend'deki özelleştirilmiş **SM-2 algoritması** ile belirlenen, günü geçmiş kartlara öncelik veren tekrar akışı.
- **3D kart çevirme animasyonu**.
- Tarayıcı içi **sesli telaffuz** (`window.speechSynthesis`).
- Kullanıcıyı bekletmeyen **asenkron (optimistic) kart geçişi**.
- Modern **modal** ve **toast** bildirimleri.

### 📱 Progressive Web App
`vite-plugin-pwa` sayesinde uygulama mobil ve masaüstü cihazlara **native uygulama gibi yüklenebilir**:
- Ana ekrana kısayol ekleme ve tam ekran deneyim.
- Statik dosyaların service worker ile önbelleğe alınarak hızlı yüklenmesi.

---

## ☁️ Dağıtım

- Frontend, **Vercel** üzerinde barındırılmaktadır: **[re-card.app](https://re-card.app)** / **[www.re-card.app](https://www.re-card.app)**.
- `re-card.app` alan adının DNS yönetimi **Cloudflare** üzerindedir; backend'e `api.re-card.app` üzerinden (Cloudflare Worker → Azure App Service) erişilir.
- API adresi, build sırasında `VITE_API_URL` ortam değişkeni ile belirlenir.

| Değişken | Açıklama |
| --- | --- |
| `VITE_API_URL` | Backend API taban adresi (ör. `https://api.re-card.app/api/v2`) |
