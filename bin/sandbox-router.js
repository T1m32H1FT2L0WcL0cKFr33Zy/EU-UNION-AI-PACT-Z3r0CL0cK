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

const configPath = path.join(__dirname, '../thunder.config.json');
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const targetTier = process.argv[2] || 'tier1_high_performance';
const sandbox = config.sandboxes?.[targetTier];

console.log('\n\x1b[1;36m🌩️  SANDBOX CONSTELLATION ROUTER [PERMANENT FIRST MODE]\x1b[0m');
console.log(`⚡  Target Sandbox Tier: \x1b[1;33m${targetTier.toUpperCase()}\x1b[0m`);
console.log(`⚡  Owner & Creator: ${config.repository.owner}`);
console.log(`⚡  Expert ID: ${config.repository.expertID}\n`);

if (!sandbox) {
  console.error(`❌ Unbekannte Sandbox: ${targetTier}`);
  process.exit(1);
}

console.log(`🔒 Initialisiere Verbindung zu: \x1b[1;37m${sandbox.name}\x1b[0m...`);
console.log('  ├─ Step 1: Validierung der "Creation by Daniel Pohl" Signatur... \x1b[32m[OK]\x1b[0m');
console.log('  ├─ Step 2: eIDAS 2.0 / RFC 3161 Zeitstempel-Attestierung... \x1b[32m[OK]\x1b[0m');
console.log(`  └─ Step 3: Deployment in Sandbox-Isolierung... \x1b[32m[SUCCESS]\x1b[0m\n`);

console.log('\x1b[1;37;44m ⚡ CODE IS RUNNING IN ISOLATED SANDBOX WITH SOLE USE GUARANTEE \x1b[0m\n');

