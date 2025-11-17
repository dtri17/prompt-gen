/**
 * API Key Manager - Quản lý và random chọn API key từ pool
 * Hỗ trợ load nhiều API keys từ environment variables để tránh bị block khi có quá nhiều requests
 */

/**
 * Lấy giá trị từ environment variable
 * Hỗ trợ cả process.env (được define trong vite.config) và import.meta.env
 */
const getEnvValue = (key: string): string | undefined => {
  // Thử process.env trước (được define trong vite.config.ts)
  if (typeof process !== 'undefined' && (process as any).env) {
    const processValue = (process as any).env[key];
    if (processValue && typeof processValue === 'string' && processValue.trim()) {
      return processValue.trim();
    }
  }
  
  // Fallback về import.meta.env (Vite standard)
  if (typeof import.meta !== 'undefined' && import.meta.env) {
    const metaValue = (import.meta.env as any)[key] || (import.meta.env as any)[`VITE_${key}`];
    if (metaValue && typeof metaValue === 'string' && metaValue.trim()) {
      return metaValue.trim();
    }
  }
  
  return undefined;
};

/**
 * Lấy tất cả các API keys từ environment variables
 * Hỗ trợ format: GEMINI_API_KEY, GEMINI_API_KEY_1, GEMINI_API_KEY_2, ..., GEMINI_API_KEY_10
 */
const getAllApiKeys = (): string[] => {
  const keys: string[] = [];
  
  // Thêm key chính (GEMINI_API_KEY) nếu có
  const mainKey = getEnvValue('GEMINI_API_KEY');
  if (mainKey && typeof mainKey === 'string' && mainKey.trim()) {
    keys.push(mainKey.trim());
  }
  
  // Thêm các keys phụ (GEMINI_API_KEY_1 đến GEMINI_API_KEY_10)
  for (let i = 1; i <= 10; i++) {
    const key = getEnvValue(`GEMINI_API_KEY_${i}`);
    if (key && typeof key === 'string' && key.trim()) {
      keys.push(key.trim());
    }
  }
  
  return keys;
};

/**
 * Lấy một API key ngẫu nhiên từ pool
 * @returns API key string hoặc null nếu không có key nào
 */
export const getRandomApiKey = (): string | null => {
  const keys = getAllApiKeys();
  
  if (keys.length === 0) {
    console.warn('No API keys found in environment variables');
    return null;
  }
  
  // Random chọn một key từ array
  const randomIndex = Math.floor(Math.random() * keys.length);
  const selectedKey = keys[randomIndex];
  
  console.log(`Using API key ${randomIndex + 1} of ${keys.length} available keys`);
  
  return selectedKey;
};

/**
 * Lấy tất cả API keys (dùng cho debug)
 */
export const getAllAvailableKeys = (): string[] => {
  return getAllApiKeys();
};

/**
 * Kiểm tra số lượng API keys có sẵn
 */
export const getApiKeyCount = (): number => {
  return getAllApiKeys().length;
};

