/**
 * Color themes for healthcare environments
 */

const colorThemes = {
  'calming-blue': {
    name: 'Calming Blue',
    rgb: { r: 100, g: 150, b: 255 },
    hex: '#6496FF',
    use: 'Waiting rooms, reduces anxiety',
    wavelength: '450-495nm'
  },
  'healing-green': {
    name: 'Healing Green',
    rgb: { r: 120, g: 220, b: 150 },
    hex: '#78DC96',
    use: 'Recovery rooms, promotes relaxation',
    wavelength: '495-570nm'
  },
  'gentle-amber': {
    name: 'Gentle Amber',
    rgb: { r: 255, g: 190, b: 100 },
    hex: '#FFBE64',
    use: 'Pediatric areas, creates warmth',
    wavelength: '570-590nm'
  },
  'soft-purple': {
    name: 'Soft Purple',
    rgb: { r: 180, g: 140, b: 255 },
    hex: '#B48CFF',
    use: 'Patient rooms at night, comfort',
    wavelength: '380-450nm'
  },
  'pure-white': {
    name: 'Pure White',
    rgb: { r: 255, g: 255, b: 255 },
    hex: '#FFFFFF',
    use: 'Examination rooms, clarity',
    wavelength: 'full-spectrum'
  }
};

/**
 * Get theme by name
 */
function getTheme(name) {
  return colorThemes[name] || colorThemes['calming-blue'];
}

/**
 * List all available themes
 */
function listThemes() {
  return Object.keys(colorThemes);
}

module.exports = {
  colorThemes,
  getTheme,
  listThemes
};
