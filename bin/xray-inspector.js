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

const repoRoot = path.join(__dirname, '..');
const configPath = path.join(repoRoot, 'thunder.config.json');
let config = {};
if (fs.existsSync(configPath)) {
  try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  } catch (err) {
    console.error(`ERROR: Failed to parse thunder.config.json: ${err.message}`);
    process.exit(1);
  }
}

const isFirstMode = config.settings?.executionPriority === 'PERMANENT_FIRST_MODE';
const levels = config.xrayScanner?.scanDepthLevels || [];

console.log('\n\x1b[1;36m🔍 X-RAY LAYER INSPECTOR INITIATED [PERMANENT FIRST MODE]\x1b[0m');
console.log('⚡ Creation by Daniel Pohl | Evidence-Based Verification\n');

const runXRayScan = () => {
  let failures = 0;

  levels.forEach((level, index) => {
    console.log(`\x1b[1;33m[EBENE ${index}] DURCHLEUCHTE: ${level}...\x1b[0m`);

    switch (index) {
      case 0: {
        const readmePath = path.join(repoRoot, 'README.md');
        const hasOwner =
          fs.existsSync(readmePath) &&
          fs.readFileSync(readmePath, 'utf8').includes('Creation by Daniel Pohl');
        console.log(
          `  └─ ⚡ Root Ownership: "Creation by Daniel Pohl" -> ${hasOwner ? '\x1b[32m[VERIFIED]\x1b[0m' : '\x1b[31m[MISSING]\x1b[0m'}`
        );
        if (!hasOwner) failures += 1;
        break;
      }
      case 1: {
        const expertId = config.repository?.expertID || 'UNCONFIGURED';
        const patentFile = path.join(repoRoot, 'PATENT.md');
        const hasPatent = fs.existsSync(patentFile);
        console.log(
          `  └─ ⚡ Patent Ref: ${expertId} -> ${hasPatent ? '\x1b[32m[PRESENT]\x1b[0m' : '\x1b[31m[MISSING]\x1b[0m'}`
        );
        if (!hasPatent) failures += 1;
        break;
      }
      case 2: {
        const manifestPath = path.join(repoRoot, 'ip-manifest.json');
        let manifestOk = false;
        if (fs.existsSync(manifestPath)) {
          try {
            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
            manifestOk = Boolean(manifest.rootMerkleHash && Array.isArray(manifest.hashedTools));
          } catch {
            manifestOk = false;
          }
        }
        console.log(
          `  └─ ⚡ IP Manifest & Hashes -> ${manifestOk ? '\x1b[32m[VALID]\x1b[0m' : '\x1b[31m[INVALID]\x1b[0m'}`
        );
        if (!manifestOk) failures += 1;
        break;
      }
      case 3: {
        const secManifest = path.join(repoRoot, 'security-modules.json');
        const hasSecManifest = fs.existsSync(secManifest);
        console.log(
          `  └─ ⚡ Security Modules Manifest -> ${hasSecManifest ? '\x1b[32m[PRESENT]\x1b[0m' : '\x1b[33m[PENDING]\x1b[0m'}`
        );
        break;
      }
      default:
        break;
    }
    console.log('');
  });

  if (isFirstMode) {
    console.log(
      '\x1b[1;37;44m ⚡ PERMANENT FIRST MODE ACTIVE: All checks evaluated against real repository artifacts. \x1b[0m\n'
    );
  }
  if (failures > 0) {
    console.error(`X-Ray Inspector failed with ${failures} error(s).`);
    process.exit(1);
  }
};

runXRayScan();

