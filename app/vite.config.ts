import { defineConfig } from 'vite';

export default defineConfig({
  root: './app',
  publicDir: '../public',
  server: {
    port: 3000,
    open: true,
  },
  define: {
    // This will replace process.env references in the code
    'process.env': {}
  },
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    rollupOptions: {
      external: [
        'react',
        'react-dom',
        'react-dom/client',
        '@google/genai',
        'uuid',
        'react-dropzone'
      ]
    }
  },
  optimizeDeps: {
    // Exclude external dependencies that are loaded via importmap
    exclude: [
      'react',
      'react-dom',
      'react-dom/client',
      '@google/genai',
      'uuid',
      'react-dropzone'
    ]
  },
  resolve: {
    alias: {
      'react': 'https://aistudiocdn.com/react@^19.2.0',
      'react-dom/client': 'https://aistudiocdn.com/react-dom@^19.2.0/client',
      'react-dom': 'https://aistudiocdn.com/react-dom@^19.2.0',
      '@google/genai': 'https://aistudiocdn.com/@google/genai@^0.15.0',
      'uuid': 'https://aistudiocdn.com/uuid@^13.0.0',
      'react-dropzone': 'https://aistudiocdn.com/react-dropzone@^14.3.8'
    }
  }
});
