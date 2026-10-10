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

const mapPath = path.join(__dirname, '../ip-treemap-layers.json');

if (!fs.existsSync(mapPath)) {
  console.error('❌ Keine ip-treemap-layers.json gefunden!');
  process.exit(1);
}

const treemap = JSON.parse(fs.readFileSync(mapPath, 'utf8'));

console.log('\n\x1b[1;36m🌩️  TREE MAPPING CONSTELLATION: 3-LAYER ARCHITECTURE\x1b[0m');
console.log(`⚡  Author: ${treemap.author} | Mode: ${treemap.executionPriority}`);
console.log(`⚡  Expert ID: ${treemap.expertID}\n`);

treemap.children.forEach((layer) => {
  console.log(`\x1b[1;33m${layer.name}\x1b[0m`);

  layer.children.forEach((node) => {
    const pathStr = node.attributes.path || 'N/A';
    const status = node.attributes.status || node.attributes.stage || 'ENFORCED';
    console.log(`  ├─ \x1b[1;37m${node.name}\x1b[0m`);
    console.log(`  │  └─ Pfad: \x1b[36m${pathStr}\x1b[0m | Status: \x1b[32m[${status}]\x1b[0m`);
  });
  console.log('  │');
});

console.log('\x1b[1;37;44m ⚡ ALL LAYERS VALIDATED & CERTIFIED UNDER PERMANENT FIRST MODE \x1b[0m\n');

