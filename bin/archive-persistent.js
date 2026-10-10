#!/usr/bin/env node
/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('\n\x1b[1;36m🏛️  INITIATING PERSISTENT ARCHIVAL PROCESS [PERMANENT FIRST MODE]\x1b[0m');
console.log('⚡ Creation by Daniel Pohl | Exclusive Sole Use Preserved\n');

// 1. Snapshot des Repositories als Tarball erstellen
const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const archiveName = `monorepo-archive-${timestamp}.tar.gz`;

console.log(`📦 Erstelle unveränderlichen Repository-Snapshot: ${archiveName}...`);
execSync(`git archive --format=tar.gz --output=./dist/${archiveName} HEAD`);

// 2. SHA-256 Hash zur Integritätssicherung
const fileBuffer = fs.readFileSync(`./dist/${archiveName}`);
const crypto = require('crypto');
const hashSum = crypto.createHash('sha256').update(fileBuffer).digest('hex');

console.log(`🔑 SHA-256 Integritäts-Hash: ${hashSum}`);

// 3. Manifest für Arweave / IPFS / Software Heritage erstellen
const manifest = {
  title: "Permanent Archive - IP Vault Framework",
  author: "Daniel Pohl",
  license: "Exclusive Sole Use",
  expertID: "EX2025D1218310",
  sha256: hashSum,
  timestamp: new Date().toISOString(),
  layers: ["Technical", "Prototype", "Audit System"]
};

fs.writeFileSync('./dist/archive-manifest.json', JSON.stringify(manifest, null, 2));

console.log('✅ Manifest & Snapshot erfolgreich für permanente Archivierung vorbereitet.');
console.log('\x1b[1;37;44m ⚡ READY FOR ARWEAVE / IPFS / SOFTWARE HERITAGE DEPOSIT \x1b[0m\n');

