/**
 * ShineHealthCareLights - Core Lighting Engine
 * Manages ambient lighting patterns for healthcare environments
 */

class ShineHealthCareLights {
  constructor(config = {}) {
    this.mode = config.mode || 'stars';
    this.color = config.color || 'calming-blue';
    this.brightness = config.brightness || 70;
    this.pattern = config.pattern || 'gentle-twinkle';
    this.isActive = false;
    this.animationFrame = null;
  }

  /**
   * Activate the lighting system
   */
  activate() {
    if (this.isActive) {
      console.log('⚠️ Lights already active');
      return;
    }

    this.isActive = true;
    console.log('✨ ShineHealthCare Lights activated');
    console.log(`   Mode: ${this.mode}`);
    console.log(`   Color: ${this.color}`);
    console.log(`   Brightness: ${this.brightness}%`);
    console.log(`   Pattern: ${this.pattern}`);
    
    this.startAnimation();
  }

  /**
   * Deactivate the lighting system
   */
  deactivate() {
    if (!this.isActive) {
      console.log('⚠️ Lights already inactive');
      return;
    }

    this.isActive = false;
    if (this.animationFrame) {
      clearInterval(this.animationFrame);
    }
    console.log('🌙 ShineHealthCare Lights deactivated');
  }

  /**
   * Start animation loop
   */
  startAnimation() {
    // Simulate animation frames
    let frame = 0;
    this.animationFrame = setInterval(() => {
      if (this.isActive) {
        this.renderFrame(frame++);
      }
    }, 100);
  }

  /**
   * Render a single animation frame
   */
  renderFrame(frame) {
    // Pattern-specific rendering logic
    switch (this.pattern) {
      case 'gentle-twinkle':
        this.renderTwinkle(frame);
        break;
      case 'breathing-wave':
        this.renderBreathing(frame);
        break;
      case 'aurora-flow':
        this.renderAurora(frame);
        break;
      case 'static-glow':
        this.renderStatic(frame);
        break;
      default:
        this.renderStatic(frame);
    }
  }

  renderTwinkle(frame) {
    // Gentle twinkling effect
    const intensity = Math.sin(frame * 0.1) * 0.3 + 0.7;
    if (frame % 50 === 0) {
      console.log(`✨ Twinkle: ${(intensity * 100).toFixed(0)}%`);
    }
  }

  renderBreathing(frame) {
    // Breathing rhythm effect
    const intensity = Math.sin(frame * 0.05) * 0.5 + 0.5;
    if (frame % 50 === 0) {
      console.log(`💫 Breathing: ${(intensity * 100).toFixed(0)}%`);
    }
  }

  renderAurora(frame) {
    // Aurora flow effect
    const intensity = (Math.sin(frame * 0.08) + 1) / 2;
    if (frame % 50 === 0) {
      console.log(`🌈 Aurora: ${(intensity * 100).toFixed(0)}%`);
    }
  }

  renderStatic(frame) {
    // Static glow
    if (frame === 0) {
      console.log(`🔆 Static Glow: ${this.brightness}%`);
    }
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig) {
    if (newConfig.mode) this.mode = newConfig.mode;
    if (newConfig.color) this.color = newConfig.color;
    if (newConfig.brightness !== undefined) this.brightness = newConfig.brightness;
    if (newConfig.pattern) this.pattern = newConfig.pattern;
    
    console.log('🔄 Configuration updated');
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      isActive: this.isActive,
      mode: this.mode,
      color: this.color,
      brightness: this.brightness,
      pattern: this.pattern
    };
  }
}

module.exports = ShineHealthCareLights;
