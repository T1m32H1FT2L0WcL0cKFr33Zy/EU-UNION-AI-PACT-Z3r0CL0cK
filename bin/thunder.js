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

if (!fs.existsSync(configPath)) {
  console.error('❌ Keine thunder.config.json gefunden!');
  process.exit(1);
}

const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

if (config.settings.verblitzt && config.settings.verthundert) {
  // Terminal-Flash (Weißes Flackern)
  process.stdout.write('\x1b[47m\x1b[37m' + ' '.repeat(process.stdout.columns || 80) + '\x1b[0m\n');
  
  console.log('\n⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡');
  console.log('🌩️  REPOSITORY STATUS: VERBLITZT & VERTHUNDERT [ACTIVE]');
  console.log(`⚡  Eigentümer: ${config.repository.owner}`);
  console.log(`⚡  Lizenz: ${config.repository.license} | eIDAS ID: ${config.repository.expertID}`);
  console.log(`⚡  Spannungslevel: ${config.settings.voltageLevel}`);
  console.log('⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡⚡\n');
} else {
  console.log('ℹ️ Repository läuft im Standard-Modus.');
}

