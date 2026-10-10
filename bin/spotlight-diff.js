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
const { execSync } = require('child_process');

const configPath = path.join(__dirname, '../thunder.config.json');
const config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, 'utf8')) : {};

const isSpotlightActive = config.visualEffects?.spotlightCone?.enabled ?? true;

console.log('\n🌩️  LIGHTNING FOLLOW & SPOTLIGHT CONE ENGINE');
console.log('⚡  Creation by Daniel Pohl | Sole Use Active\n');

if (isSpotlightActive) {
  try {
    const diff = execSync('git diff HEAD~1', { encoding: 'utf8' });
    const lines = diff.split('\n');

    lines.forEach((line) => {
      if (line.startsWith('+')) {
        // Leuchtkegel-Fokus für neuen / verifizierten Code
        console.log(`\x1b[1;33m⚡ \x1b[1;37;44m ${line} \x1b[0m`);
      } else if (line.startsWith('-')) {
        // Warnender Blitz für entfernte Zeilen
        console.log(`\x1b[1;31m🌩️ \x1b[1;37;41m ${line} \x1b[0m`);
      } else {
        // Standard-Code im abgedunkelten Kegelschatten
        console.log(`\x1b[0;36m│\x1b[0m \x1b[2m${line}\x1b[0m`);
      }
    });
  } catch (e) {
    console.log('✅ Keine unbehandelten Git-Änderungen im Leuchtkegel.');
  }
} else {
  console.log('ℹ️ Spotlight Cone ist in thunder.config.json deaktiviert.');
}

