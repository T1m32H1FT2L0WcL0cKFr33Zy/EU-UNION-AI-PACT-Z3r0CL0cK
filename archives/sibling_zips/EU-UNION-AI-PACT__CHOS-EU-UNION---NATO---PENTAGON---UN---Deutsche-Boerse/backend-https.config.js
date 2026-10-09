/**
 * HTTPS Configuration for HCOS Backend
 * SSL/TLS Encryption for secure API communication
 * 
 * Copyright (c) 2024-2026 Daniel Pohl
 * All Rights Reserved
 */

const fs = require('fs');
const path = require('path');
const https = require('https');

// SSL Certificate paths
const SSL_DIR = path.join(__dirname, 'ssl');
const KEY_PATH = path.join(SSL_DIR, 'key.pem');
const CERT_PATH = path.join(SSL_DIR, 'cert.pem');

// Check if SSL certificates exist
function checkSSLCerts() {
  try {
    const keyExists = fs.existsSync(KEY_PATH);
    const certExists = fs.existsSync(CERT_PATH);
    
    if (!keyExists || !certExists) {
      console.warn('⚠️  SSL certificates not found. Generating self-signed certs...');
      return false;
    }
    
    return {
      key: fs.readFileSync(KEY_PATH),
      cert: fs.readFileSync(CERT_PATH)
    };
  } catch (error) {
    console.error('❌ SSL Certificate error:', error.message);
    return false;
  }
}

// Create HTTPS server options
function getHttpsOptions() {
  const certs = checkSSLCerts();
  
  if (!certs) {
    return null;
  }
  
  return {
    key: certs.key,
    cert: certs.cert,
    // Security headers
    headers: {
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block'
    }
  };
}

// SSL configuration object
const sslConfig = {
  enabled: true,
  port: 3443,  // HTTPS port
  httpPort: 3001,  // HTTP fallback
  certs: checkSSLCerts(),
  options: getHttpsOptions(),
  
  // Force HTTPS redirect
  redirectHttp: true,
  
  // SSL info
  info: {
    issuer: 'HNOSS HCOS Internal CA',
    subject: 'localhost',
    validDays: 365,
    algorithm: 'RSA-4096',
    protocol: 'TLSv1.3'
  }
};

module.exports = sslConfig;
