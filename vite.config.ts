import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa'; // 👈 1. Import the plugin

// https://vitejs.dev/config/
export default defineConfig({
  base: '/OnTime/', // Keep this for GitHub Pages
  plugins: [
    react(),
    VitePWA({ // 👈 2. Add the plugin configuration
      registerType: 'autoUpdate',
      includeAssets: ['bus-icon.svg'],
      manifest: {
        name: 'On Time Bus Tracker',
        short_name: 'OnTime',
        description: 'Real-time college bus tracking with 3D visualization.',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        display: 'standalone',
        scope: '/OnTime/',
        start_url: '/OnTime/',
        icons: [
          {
            src: 'pwa-192x192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'pwa-256x256.png',
            sizes: '256x256',
            type: 'image/png',
          },
          {
            src: 'pwa-256x256.png',
            sizes: '256x256',
            type: 'image/png',
            purpose: 'any maskable',
          }
        ],
      },
    })
  ],
});
