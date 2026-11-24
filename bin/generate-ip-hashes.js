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
const crypto = require('crypto');
const { execFileSync } = require('child_process');

console.log('\n\x1b[1;36m🔐 FUNCTIONAL & TOOL INTEGRITY HASHING ENGINE\x1b[0m');
console.log('⚡ Creation by Daniel Pohl | Exclusive Sole Use Enforced\n');

// Funktion zum Erzeugen eines SHA-256 Hashes
const hashContent = (content) => {
  return crypto.createHash('sha256').update(content).digest('hex');
};

const modulesDir = path.join(__dirname, '../packages');
const manifest = {
  author: "Daniel Pohl",
  license: "Exclusive Sole Use",
  expertID: "EX2025D1218310",
  executionPriority: "PERMANENT_FIRST_MODE",
  hashedModules: [],
  hashedTools: [],
  hashedEndpoints: []
};

// 1. Scanne und hashe alle spezialisierten Module
console.log('\x1b[1;33m[1/3] Hashe spezialisierte Module in /packages...\x1b[0m');
if (fs.existsSync(modulesDir)) {
  const packages = fs.readdirSync(modulesDir).sort();
  packages.forEach((pkg) => {
    const pkgPath = path.join(modulesDir, pkg);
    if (fs.statSync(pkgPath).isDirectory()) {
      const files = execFileSync('git', ['ls-files', pkgPath], { encoding: 'utf8' })
        .trim()
        .split('\n')
        .filter(Boolean);
      let combinedContent = '';
      files.forEach((f) => {
        if (fs.existsSync(f)) combinedContent += fs.readFileSync(f, 'utf8');
      });
      const pkgHash = hashContent(combinedContent);
      manifest.hashedModules.push({ module: pkg, sha256: pkgHash });
      console.log(`  ├─ Module [${pkg}]: \x1b[32m${pkgHash.substring(0, 16)}...\x1b[0m`);
    }
  });
}

// 2. Hashe Tools und Skripte in /bin
console.log('\n\x1b[1;33m[2/3] Hashe CLI- & MCP-Tools in /bin...\x1b[0m');
const binDir = path.join(__dirname, '../bin');
if (fs.existsSync(binDir)) {
  const tools = fs.readdirSync(binDir).sort();
  tools.forEach((tool) => {
    const toolContent = fs.readFileSync(path.join(binDir, tool), 'utf8');
    const toolHash = hashContent(toolContent);
    manifest.hashedTools.push({ tool, sha256: toolHash });
    console.log(`  ├─ Tool [${tool}]: \x1b[32m${toolHash.substring(0, 16)}...\x1b[0m`);
  });
}

// 3. Berechne den Gesamten Merkle-Root Hash aller Hashes
const allHashesCombined = JSON.stringify(manifest.hashedModules) + JSON.stringify(manifest.hashedTools);
manifest.rootMerkleHash = hashContent(allHashesCombined);

console.log(`\n\x1b[1;37;44m ⚡ ROOT MERKLE HASH: ${manifest.rootMerkleHash} \x1b[0m\n`);

// Manifest speichern (stabil: generatedAt bleibt unverändert, solange sich der
// Merkle-Root nicht ändert — so bleibt die Datei byte-stabil und der CI-Drift-Check
// (git diff --exit-code) schlägt nur bei echten Änderungen an Modulen/Tools an.
const manifestPath = path.join(__dirname, '../ip-manifest.json');
let previous = null;
if (fs.existsSync(manifestPath)) {
  try {
    previous = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch {
    previous = null;
  }
}
if (previous && previous.rootMerkleHash === manifest.rootMerkleHash && previous.generatedAt) {
  manifest.generatedAt = previous.generatedAt;
}
fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
console.log('✅ Hashing & Attestierung erfolgreich unter ip-manifest.json gespeichert.');

