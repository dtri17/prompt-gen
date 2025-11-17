import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    
    // Tạo object chứa tất cả API keys để expose cho client
    const apiKeysDefine: Record<string, string> = {
      'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY),
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    };
    
    // Thêm các keys từ GEMINI_API_KEY_1 đến GEMINI_API_KEY_10
    for (let i = 1; i <= 10; i++) {
      const keyName = `GEMINI_API_KEY_${i}`;
      if (env[keyName]) {
        apiKeysDefine[`process.env.${keyName}`] = JSON.stringify(env[keyName]);
      }
    }
    
    // Expose cho import.meta.env (Vite standard)
    const viteEnvDefine: Record<string, string> = {
      'import.meta.env.VITE_GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    };
    
    for (let i = 1; i <= 10; i++) {
      const keyName = `GEMINI_API_KEY_${i}`;
      if (env[keyName]) {
        viteEnvDefine[`import.meta.env.VITE_${keyName}`] = JSON.stringify(env[keyName]);
        viteEnvDefine[`import.meta.env.${keyName}`] = JSON.stringify(env[keyName]);
      }
    }
    
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        ...apiKeysDefine,
        ...viteEnvDefine,
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
