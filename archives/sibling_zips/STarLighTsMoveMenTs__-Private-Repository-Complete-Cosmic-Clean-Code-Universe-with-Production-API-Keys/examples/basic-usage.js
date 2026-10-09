/**
 * Basic Example: Using ShineHealthCareLights
 */

const { ShineHealthCareLights } = require('../src');

// Create a new lighting instance
const lights = new ShineHealthCareLights({
  mode: 'stars',
  color: 'calming-blue',
  brightness: 70,
  pattern: 'gentle-twinkle'
});

// Activate the lights
console.log('🏥 Starting ShineHealthCare Wall Lights Demo\n');
lights.activate();

// Let it run for 5 seconds
setTimeout(() => {
  console.log('\n📊 Current Status:', lights.getStatus());
  
  // Update configuration
  console.log('\n🔄 Switching to breathing wave pattern...\n');
  lights.updateConfig({
    pattern: 'breathing-wave',
    brightness: 50
  });
}, 5000);

// Deactivate after 10 seconds
setTimeout(() => {
  console.log('\n👋 Shutting down...');
  lights.deactivate();
  process.exit(0);
}, 10000);
