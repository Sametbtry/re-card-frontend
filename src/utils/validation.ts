export const EMAIL_ERROR_MESSAGE =
    'Geçerli bir e-posta adresi giriniz (örnek: email@example.com)';

const LOCAL_PART_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+$/;
const DOMAIN_LABEL_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
const TLD_RE = /^[A-Za-z]{2,}$/;

/**
 * Validates strict `email@example.com` format compatible with Resend's `to` field.
 */
export const isValidEmail = (value: string): boolean => {
    const trimmed = value.trim();
    if (!trimmed || trimmed.length > 254) {
        return false;
    }

    if (/\s/.test(trimmed) || trimmed.includes('<') || trimmed.includes('>')) {
        return false;
    }

    const parts = trimmed.split('@');
    if (parts.length !== 2) {
        return false;
    }

    const [local, domain] = parts;
    if (!local || local.length > 64 || !domain || domain.length > 253) {
        return false;
    }

    if (local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
        return false;
    }

    if (!LOCAL_PART_RE.test(local)) {
        return false;
    }

    const labels = domain.split('.');
    if (labels.length < 2) {
        return false;
    }

    if (!labels.every((label) => DOMAIN_LABEL_RE.test(label))) {
        return false;
    }

    if (!TLD_RE.test(labels[labels.length - 1])) {
        return false;
    }

    return true;
};
