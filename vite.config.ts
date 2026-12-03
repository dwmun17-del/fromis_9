import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' → 정적 호스팅(GitHub Pages, Vercel, 로컬 파일 서버) 어디서나 동작
export default defineConfig({
  base: './',
  plugins: [react()],
});
