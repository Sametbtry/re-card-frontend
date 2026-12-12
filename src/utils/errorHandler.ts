export const errorTranslations: Record<string, string> = {
    "Flashcard not found": "Kart bulunamadı.",
    "You haven't studied this card yet.": "Bu kartı henüz çalışmadınız.",
    "Not authorized to update this card": "Bu kartı güncelleme yetkiniz yok.",
    "Not authorized to delete this card": "Bu kartı silme yetkiniz yok.",
    "Could not validate credentials": "Oturum bilgileri doğrulanamadı.",
    "user already exist": "Bu kullanıcı adı zaten alınmış.",
    "email already exist": "Bu e-posta adresi zaten kullanımda.",
    "create_user error on crud": "Kullanıcı oluşturulurken bir hata meydana geldi.",
    "Incorrect username or password": "Kullanıcı adı veya şifre hatalı."
};

export const getErrorMessage = (err: any, defaultMessage: string = "Bir hata oluştu"): string => {
    const detail = err?.response?.data?.detail;

    let errorString = "";
    if (Array.isArray(detail)) {
        errorString = detail[0]?.msg || "";
    } else if (typeof detail === "string") {
        errorString = detail;
    }

    if (!errorString) {
        return defaultMessage;
    }
    let finalMessage = errorTranslations[errorString] || errorString;

    // Pydantic/FastAPI "Value error, " ön ekini temizle
    return finalMessage.replace(/^Value error,\s*/i, "");
};
