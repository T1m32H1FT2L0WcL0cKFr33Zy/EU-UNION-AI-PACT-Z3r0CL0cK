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

