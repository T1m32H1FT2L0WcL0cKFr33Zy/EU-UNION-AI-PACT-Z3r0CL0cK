/**
 * HTTPS Configuration for HCOS Frontend
 * Secure API communication settings
 * 
 * Copyright (c) 2024-2026 Daniel Pohl
 * All Rights Reserved
 */

// API Base URLs
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:3443';
const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'wss://localhost:3443';

// HTTPS Configuration
export const httpsConfig = {
  // API endpoints (HTTPS)
  api: {
    baseURL: API_BASE_URL,
    timeout: 30000,
    headers: {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    }
  },
  
  // WebSocket (WSS - Secure WebSocket)
  websocket: {
    url: `${WS_BASE_URL}/ws`,
    secure: true,
    reconnectInterval: 5000,
    maxReconnectAttempts: 10
  },
  
  // SSL/TLS Settings
  ssl: {
    rejectUnauthorized: false, // For self-signed certs (production: true)
    strictSSL: true
  },
  
  // Security headers for fetch requests
  securityHeaders: {
    'Accept': 'application/json',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  }
};

// Fetch wrapper with HTTPS
export async function secureFetch(endpoint: string, options: RequestInit = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config = {
    ...options,
    headers: {
      ...httpsConfig.api.headers,
      ...httpsConfig.securityHeaders,
      ...options.headers
    },
    // For self-signed certificates in development
    mode: 'cors' as RequestMode,
    credentials: 'include' as RequestCredentials
  };
  
  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      throw new Error(`HTTPS Error: ${response.status} ${response.statusText}`);
    }
    
    return response.json();
  } catch (error) {
    console.error('🔒 HTTPS Request failed:', error);
    throw error;
  }
}

// Secure WebSocket connection
export function createSecureWebSocket(path: string = '/ws'): WebSocket {
  const wsUrl = `${WS_BASE_URL}${path}`;
  
  console.log('🔒 Connecting to secure WebSocket:', wsUrl);
  
  const ws = new WebSocket(wsUrl);
  
  ws.onopen = () => {
    console.log('✅ Secure WebSocket connected (WSS)');
  };
  
  ws.onerror = (error) => {
    console.error('❌ WebSocket error:', error);
  };
  
  return ws;
}

export default httpsConfig;
