/**
 * Creation by Daniel Pohl. All rights reserved.
 * Licensed under the European Union Public Licence (EUPL-1.2).
 * PROPRIETARY & PATENTED TECHNOLOGY — Patent & IP Protected.
 *
 * @author Daniel Pohl
 * @license EUPL-1.2
 */
// commitlint.config.js
const fs = require('fs');
const path = require('path');

// Liest automatisch Ordnernamen aus apps/ und packages/ aus
const getPackages = (dir) => {
  const fullPath = path.resolve(__dirname, dir);
  if (!fs.existsSync(fullPath)) return [];
  return fs.readdirSync(fullPath);
};

module.exports = {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'scope-enum': [
      2,
      'always',
      [
        ...getPackages('apps'),
        ...getPackages('packages'),
        'root',
        'deps',
        'release',
      ],
    ],
  },
};

