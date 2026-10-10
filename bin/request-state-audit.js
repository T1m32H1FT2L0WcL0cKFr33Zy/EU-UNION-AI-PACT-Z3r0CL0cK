#!/usr/bin/env node
/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 */

const fs = require('fs');
const path = require('path');

console.log('\n\x1b[1;36m🏛️  ERELLE STAATLICHES AUDIT-PAKET [PERMANENT FIRST MODE]\x1b[0m');
console.log('⚡ Creation by Daniel Pohl | Expert ID: EX2025D1218310\n');

// 1. Manifest einlesen
const manifestPath = path.join(__dirname, '../ip-manifest.json');
if (!fs.existsSync(manifestPath)) {
  console.error('❌ Kein ip-manifest.json gefunden! Bitte erstelle die Hashes mit `pnpm run hashes:generate`.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

// 2. Offizielles Audit-Antragsdokument generieren
const auditRequest = {
  submissionType: "OFFICIAL_STATE_AUDIT_REQUEST",
  applicant: {
    name: "Daniel Pohl",
    role: "Global IT Infrastructure Strategic Architect & European Commission Expert",
    expertRegistrationID: "EX2025D1218310",
    location: "Detmold, Germany / EU"
  },
  frameworkScope: {
    license: "Exclusive Sole Use / EUPL-1.2",
    executionPriority: "PERMANENT_FIRST_MODE",
    layers: ["Technical", "Prototype", "Audit System"],
    rootMerkleHash: manifest.rootMerkleHash,
    timestamp: new Date().toISOString()
  },
  complianceStandardsRequested: [
    "eIDAS 2.0 EUDI Wallet & EAA Specifications",
    "EU AI Act Conformity Assessment",
    "BSI C5 / IT-Grundschutz Baseline",
    "WIPO / EPO Prior Art Protection"
  ]
};

const outputPath = path.join(__dirname, '../dist/state-audit-request.json');
fs.writeFileSync(outputPath, JSON.stringify(auditRequest, null, 2));

console.log('📦 Audit-Antrag erfolgreich kompiliert.');
console.log(`📂 Ablageort: dist/state-audit-request.json`);
console.log(`🔑 Root Merkle Hash: \x1b[32m${manifest.rootMerkleHash}\x1b[0m`);
console.log('\n\x1b[1;37;44m ⚡ READY FOR SUBMISSION TO EU / BSI / STATE AUDIT AUTHORITIES \x1b[0m\n');

