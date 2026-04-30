/**
 * ブラウザの永続クッキーに Gemini API キーを保存（同一端末・同一ブラウザでログアウト後も残る）
 */
const COOKIE_NAME = 'mangaflow_gemini_api_key';
/** 約400日（秒） */
const MAX_AGE_SEC = 400 * 24 * 60 * 60;

function buildCookieString(value: string): string {
  const encoded = encodeURIComponent(value);
  let line = `${COOKIE_NAME}=${encoded}; path=/; max-age=${MAX_AGE_SEC}; SameSite=Lax`;
  if (typeof location !== 'undefined' && location.protocol === 'https:') {
    line += '; Secure';
  }
  return line;
}

export function getStoredApiKey(): string | null {
  if (typeof document === 'undefined') return null;
  const prefix = `${COOKIE_NAME}=`;
  const cookies = document.cookie.split(';');
  for (const raw of cookies) {
    const part = raw.trim();
    if (part.startsWith(prefix)) {
      const encoded = part.slice(prefix.length);
      try {
        return decodeURIComponent(encoded);
      } catch {
        return encoded;
      }
    }
  }
  return null;
}

export function setStoredApiKey(key: string): void {
  if (typeof document === 'undefined') return;
  document.cookie = buildCookieString(key.trim());
}

export function clearStoredApiKey(): void {
  if (typeof document === 'undefined') return;
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

export function hasStoredApiKey(): boolean {
  return !!getStoredApiKey()?.trim();
}

/** クッキー → ビルド時の環境変数（.env）の順 */
export function getResolvedApiKey(): string {
  const fromCookie = getStoredApiKey()?.trim();
  if (fromCookie) return fromCookie;
  const env = typeof process !== 'undefined' && process.env?.API_KEY;
  return typeof env === 'string' ? env.trim() : '';
}
