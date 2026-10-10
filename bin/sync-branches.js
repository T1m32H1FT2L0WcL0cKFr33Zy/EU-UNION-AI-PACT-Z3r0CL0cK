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

console.log('\n\x1b[1;36m⚡ DREI-ABLEGER SYNCHRONISATION INITIATED [PERMANENT FIRST MODE]\x1b[0m');
console.log('⚡ Creation by Daniel Pohl | Exclusive Sole Use Enforced\n');

const runStep = (cmd, label) => {
  console.log(`\x1b[1;33m[STEP] ${label}...\x1b[0m`);
  try {
    execSync(cmd, { stdio: 'inherit' });
    console.log(`\x1b[32m  └─ Success\x1b[0m\n`);
  } catch (err) {
    console.error(`\x1b[31m  └─ Failed in Step: ${label}\x1b[0m\n`);
    process.exit(1);
  }
};

// 1. Test-Ableger validieren
runStep('git checkout test-lab && pnpm run test', '1. Test-Ableger (Test & Lab Execution)');

// 2. Security-Ableger durchleuchten (Security Pipeline)
runStep('git checkout security-pipeline && pnpm run xray:first', '2. Security-Ableger (X-Ray & Provenance Scan)');

// 3. In Production-Ableger überführen (Fertiges)
runStep('git checkout production && git merge security-pipeline --no-ff -m "Release: Production Build Certified by Daniel Pohl"', '3. Production-Ableger (Fertiges Release)');

console.log('\x1b[1;37;44m ⚡ ALLE 3 ABLEGER ERFOLGREICH VERBLITZT UND SYNCHRONISIERT \x1b[0m\n');

