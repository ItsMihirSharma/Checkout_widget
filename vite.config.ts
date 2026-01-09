import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react()],
    build: {
        outDir: 'dist',
        assetsDir: 'assets',
        rollupOptions: {
            output: {
                entryFileNames: 'checkout.js',
                chunkFileNames: 'checkout-[hash].js',
                assetFileNames: (assetInfo) => {
                    if (assetInfo.name?.endsWith('.css')) {
                        return 'checkout.css';
                    }
                    return 'assets/[name]-[hash][extname]';
                }
            }
        }
    },
    base: './',
    server: {
        port: 5175
    }
})
