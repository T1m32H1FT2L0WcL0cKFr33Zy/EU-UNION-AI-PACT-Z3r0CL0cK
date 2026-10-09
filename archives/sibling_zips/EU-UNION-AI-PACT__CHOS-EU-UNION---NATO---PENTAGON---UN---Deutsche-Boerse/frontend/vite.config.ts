import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import fs from 'fs'

// HTTPS Configuration
const useHTTPS = true
const sslKey = fs.existsSync('../ssl/key.pem') ? fs.readFileSync('../ssl/key.pem') : undefined
const sslCert = fs.existsSync('../ssl/cert.pem') ? fs.readFileSync('../ssl/cert.pem') : undefined

export default defineConfig({
  plugins: [react()],
  base: '/',
  build: {
    outDir: 'dist',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          react: ['react', 'react-dom'],
          router: ['react-router-dom'],
        },
      },
    },
  },
  resolve: {
    alias: {
      'three/webgpu': path.resolve('./src/stubs/three-webgpu-stub.js'),
      'three/tsl':    path.resolve('./src/stubs/three-tsl-stub.js'),
    },
  },
  optimizeDeps: {
    include: ['three'],
  },
  server: {
    port: 3443,
    https: useHTTPS && sslKey && sslCert ? {
      key: sslKey,
      cert: sslCert,
    } : false,
    proxy: {
      '/api': {
        target: 'https://localhost:3443',
        changeOrigin: true,
        secure: false, // Allow self-signed certs
      },
      '/ws': {
        target: 'wss://localhost:3443',
        ws: true,
        secure: false, // Allow self-signed certs
      },
    },
    headers: {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
    },
  },
})
