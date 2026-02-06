import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@features': path.resolve(__dirname, './src/features'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@services': path.resolve(__dirname, './src/services'),
      '@utils': path.resolve(__dirname, './src/utils'),
      '@types': path.resolve(__dirname, './src/types'),
      '@stores': path.resolve(__dirname, './src/stores'),
    },
  },
  server: {
    port: 5174, // Using existing port from previous project
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    chunkSizeWarningLimit: 1000, // Increase limit to 1MB
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // Vendor chunks
          if (id.includes('node_modules')) {
            if (id.includes('react') || id.includes('react-dom') || id.includes('react-router')) {
              return 'vendor-react';
            }
            if (id.includes('@headlessui') || id.includes('@heroicons') || id.includes('lucide-react')) {
              return 'vendor-ui';
            }
            if (id.includes('zustand') || id.includes('dompurify')) {
              return 'vendor-utils';
            }
            return 'vendor-other';
          }
          
          // Content components chunk
          if (id.includes('/pages/super-admin/') && id.includes('Content')) {
            return 'content-components';
          }
          
          // Super admin pages chunk
          if (id.includes('/pages/super-admin/')) {
            return 'super-admin-pages';
          }
          
          // Client pages chunk
          if (id.includes('/pages/client/')) {
            return 'client-pages';
          }
          
          // Team member pages chunk
          if (id.includes('/pages/team-member/')) {
            return 'team-member-pages';
          }
          
          // Tenant admin pages chunk
          if (id.includes('/pages/tenant-admin/')) {
            return 'tenant-admin-pages';
          }
        },
      },
    },
  },
});

