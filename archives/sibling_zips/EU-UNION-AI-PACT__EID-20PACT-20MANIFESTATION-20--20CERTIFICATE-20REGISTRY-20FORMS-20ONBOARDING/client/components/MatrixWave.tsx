import { useEffect, useRef } from 'react';

interface MatrixWaveProps {
  className?: string;
}

export const MatrixWave: React.FC<MatrixWaveProps> = ({ className = '' }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const resizeCanvas = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Matrix characters
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz!@#$%^&*()_+-=[]{}|;:,.<>?';
    const fontSize = 14;
    const columns = Math.floor(width / fontSize);
    
    // Array of y positions for each column
    const drops: number[] = [];
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.random() * height;
    }

    // Wave parameters
    let waveOffset = 0;
    const waveSpeed = 0.02;
    const waveAmplitude = 30;
    const waveFrequency = 0.01;

    const draw = () => {
      // Semi-transparent background for trail effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, width, height);

      // Update wave offset
      waveOffset += waveSpeed;

      ctx.font = `${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        // Wave effect - horizontal displacement based on y position
        const waveX = Math.sin((drops[i] * waveFrequency) + waveOffset) * waveAmplitude;
        const x = i * fontSize + waveX;

        // Gradient color based on position (green matrix effect)
        const alpha = Math.max(0.1, 1 - (drops[i] / height));
        ctx.fillStyle = `rgba(0, 255, 65, ${alpha})`;

        // Random character
        const char = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(char, x, drops[i]);

        // Move drop down
        drops[i] += fontSize;

        // Random reset
        if (drops[i] > height && Math.random() > 0.975) {
          drops[i] = 0;
        }
      }
    };

    const animate = () => {
      draw();
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-0 opacity-30 ${className}`}
      style={{ background: 'linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%)' }}
    />
  );
};
