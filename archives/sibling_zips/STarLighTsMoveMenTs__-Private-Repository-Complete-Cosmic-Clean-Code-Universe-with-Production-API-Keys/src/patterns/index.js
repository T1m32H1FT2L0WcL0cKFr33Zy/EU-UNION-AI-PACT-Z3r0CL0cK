/**
 * Animation patterns for healthcare lighting
 */

const patterns = {
  'gentle-twinkle': {
    name: 'Gentle Twinkle',
    description: 'Slow, soothing star-like blinking',
    speed: 'slow',
    intensity: 'medium',
    therapeutic: 'anxiety-reduction'
  },
  'breathing-wave': {
    name: 'Breathing Wave',
    description: 'Synchronized breathing rhythm',
    speed: 'very-slow',
    intensity: 'low',
    therapeutic: 'stress-relief'
  },
  'aurora-flow': {
    name: 'Aurora Flow',
    description: 'Smooth color transitions',
    speed: 'medium',
    intensity: 'medium',
    therapeutic: 'relaxation'
  },
  'static-glow': {
    name: 'Static Glow',
    description: 'Constant ambient light',
    speed: 'none',
    intensity: 'adjustable',
    therapeutic: 'comfort'
  }
};

module.exports = patterns;
