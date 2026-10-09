/**
 * Tests for ShineHealthCareLights
 */

const ShineHealthCareLights = require('../src/core/LightEngine');

describe('ShineHealthCareLights', () => {
  let lights;

  beforeEach(() => {
    lights = new ShineHealthCareLights({
      mode: 'stars',
      color: 'calming-blue',
      brightness: 70,
      pattern: 'gentle-twinkle'
    });
  });

  afterEach(() => {
    if (lights.isActive) {
      lights.deactivate();
    }
  });

  test('should initialize with default config', () => {
    const defaultLights = new ShineHealthCareLights();
    expect(defaultLights.mode).toBe('stars');
    expect(defaultLights.color).toBe('calming-blue');
    expect(defaultLights.brightness).toBe(70);
    expect(defaultLights.pattern).toBe('gentle-twinkle');
  });

  test('should initialize with custom config', () => {
    expect(lights.mode).toBe('stars');
    expect(lights.color).toBe('calming-blue');
    expect(lights.brightness).toBe(70);
    expect(lights.pattern).toBe('gentle-twinkle');
  });

  test('should activate lights', () => {
    lights.activate();
    expect(lights.isActive).toBe(true);
  });

  test('should deactivate lights', () => {
    lights.activate();
    lights.deactivate();
    expect(lights.isActive).toBe(false);
  });

  test('should update configuration', () => {
    lights.updateConfig({
      brightness: 80,
      pattern: 'breathing-wave'
    });
    expect(lights.brightness).toBe(80);
    expect(lights.pattern).toBe('breathing-wave');
  });

  test('should return current status', () => {
    const status = lights.getStatus();
    expect(status).toHaveProperty('isActive');
    expect(status).toHaveProperty('mode');
    expect(status).toHaveProperty('color');
    expect(status).toHaveProperty('brightness');
    expect(status).toHaveProperty('pattern');
  });

  test('should not activate twice', () => {
    lights.activate();
    const consoleSpy = jest.spyOn(console, 'log');
    lights.activate();
    expect(consoleSpy).toHaveBeenCalledWith('⚠️ Lights already active');
    consoleSpy.mockRestore();
  });
});
