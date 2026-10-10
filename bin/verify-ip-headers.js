#!/usr/bin/env node
/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 */

// IP- & Header-Validation
// Prüft die Integrität des IP-Manifests und das Vorhandensein der
// Header-Notiz in den zentralen Dateien. Wird vom pre-commit-Hook aufgerufen.

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const manifestPath = path.join(root, 'ip-manifest.json');
const thunderConfigPath = path.join(root, 'thunder.config.json');

let failures = 0;

function fail(msg) {
  failures += 1;
  console.error(`❌ ${msg}`);
}

function ok(msg) {
  console.log(`✅ ${msg}`);
}

// 1) IP-Manifest muss existieren und gültiges JSON sein
if (!fs.existsSync(manifestPath)) {
  fail(`ip-manifest.json nicht gefunden (${manifestPath})`);
} else {
  try {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (manifest && typeof manifest === 'object') {
      ok('ip-manifest.json ist gültiges JSON.');
    } else {
      fail('ip-manifest.json ist kein JSON-Objekt.');
    }
  } catch (e) {
    fail(`ip-manifest.json ist kein gültiges JSON: ${e.message}`);
  }
}

// 2) thunder.config.json muss existieren und gültiges JSON sein
if (!fs.existsSync(thunderConfigPath)) {
  fail(`thunder.config.json nicht gefunden (${thunderConfigPath})`);
} else {
  try {
    JSON.parse(fs.readFileSync(thunderConfigPath, 'utf8'));
    ok('thunder.config.json ist gültiges JSON.');
  } catch (e) {
    fail(`thunder.config.json ist kein gültiges JSON: ${e.message}`);
  }
}

// 3) Header-Notiz in zentralen Dateien prüfen (nicht fatal, nur Hinweis)
const headerNotice = 'Creation by Daniel Pohl';
const headerFiles = ['README.md', 'LICENSE.md', 'PATENT.md'];
for (const rel of headerFiles) {
  const p = path.join(root, rel);
  if (!fs.existsSync(p)) {
    continue; // Datei optional
  }
  const content = fs.readFileSync(p, 'utf8');
  if (content.includes(headerNotice)) {
    ok(`Header-Notiz vorhanden in ${rel}.`);
  } else {
    console.log(`⚠️  Header-Notiz fehlt in ${rel} (Hinweis, nicht fatal).`);
  }
}

if (failures > 0) {
  console.error(`\n❌ IP- & Header-Validation fehlgeschlagen (${failures} Fehler).`);
  process.exit(1);
}

console.log('\n✅ IP- & Header-Validation erfolgreich.');
process.exit(0);
