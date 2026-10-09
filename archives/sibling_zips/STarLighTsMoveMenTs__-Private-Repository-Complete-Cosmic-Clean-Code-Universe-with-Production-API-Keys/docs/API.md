# API Documentation

## ShineHealthCareLights Class

The main class for controlling healthcare ambient lighting.

### Constructor

```javascript
new ShineHealthCareLights(config)
```

**Parameters:**
- `config` (Object, optional): Configuration object
  - `mode` (String): Lighting mode - default: `'stars'`
  - `color` (String): Color theme - default: `'calming-blue'`
  - `brightness` (Number): Brightness level (0-100) - default: `70`
  - `pattern` (String): Animation pattern - default: `'gentle-twinkle'`

### Methods

#### `activate()`
Activates the lighting system and starts the animation.

**Returns:** void

**Example:**
```javascript
lights.activate();
```

#### `deactivate()`
Deactivates the lighting system and stops the animation.

**Returns:** void

**Example:**
```javascript
lights.deactivate();
```

#### `updateConfig(newConfig)`
Updates the current configuration without restarting.

**Parameters:**
- `newConfig` (Object): Partial configuration to update
  - `mode` (String, optional): New lighting mode
  - `color` (String, optional): New color theme
  - `brightness` (Number, optional): New brightness level
  - `pattern` (String, optional): New animation pattern

**Returns:** void

**Example:**
```javascript
lights.updateConfig({
  brightness: 80,
  pattern: 'breathing-wave'
});
```

#### `getStatus()`
Returns the current status of the lighting system.

**Returns:** Object
- `isActive` (Boolean): Whether lights are currently active
- `mode` (String): Current mode
- `color` (String): Current color theme
- `brightness` (Number): Current brightness
- `pattern` (String): Current pattern

**Example:**
```javascript
const status = lights.getStatus();
console.log(status);
// { isActive: true, mode: 'stars', color: 'calming-blue', brightness: 70, pattern: 'gentle-twinkle' }
```

## Available Themes

### Color Themes

- **calming-blue**: Reduces anxiety in waiting rooms
- **healing-green**: Promotes relaxation in recovery rooms
- **gentle-amber**: Creates warmth in pediatric areas
- **soft-purple**: Nighttime comfort in patient rooms
- **pure-white**: Examination rooms, clarity

### Animation Patterns

- **gentle-twinkle**: Slow, soothing star-like blinking
- **breathing-wave**: Synchronized breathing rhythm
- **aurora-flow**: Smooth color transitions
- **static-glow**: Constant ambient light

## Configuration File

Example `config/default.json`:

```json
{
  "theme": "calming-blue",
  "pattern": "gentle-twinkle",
  "brightness": 60,
  "autoAdjust": true,
  "schedule": {
    "day": {
      "start": "06:00",
      "end": "18:00",
      "brightness": 80,
      "pattern": "static-glow"
    },
    "night": {
      "start": "18:00",
      "end": "06:00",
      "brightness": 40,
      "pattern": "breathing-wave"
    }
  }
}
```

## Usage Examples

### Basic Usage
```javascript
const { ShineHealthCareLights } = require('./src');

const lights = new ShineHealthCareLights({
  mode: 'stars',
  color: 'calming-blue',
  brightness: 70,
  pattern: 'gentle-twinkle'
});

lights.activate();
```

### Scheduled Lighting
```javascript
const config = require('./config/default.json');
const lights = new ShineHealthCareLights(config.departments.recovery);

lights.activate();
```

### Dynamic Updates
```javascript
// Start with gentle lighting
lights.activate();

// Increase for medical procedure
lights.updateConfig({ brightness: 100, color: 'pure-white' });

// Return to calming mode
lights.updateConfig({ brightness: 60, color: 'calming-blue' });
```
