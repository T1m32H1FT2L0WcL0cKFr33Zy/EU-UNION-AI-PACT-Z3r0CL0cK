import { useEffect, useRef } from 'react';

interface ShootingStarsProps {
  className?: string;
  starCount?: number;
}

interface Star {
  x: number;
  y: number;
  length: number;
  speed: number;
  opacity: number;
  color: string;
  angle: number;
}

export const ShootingStars: React.FC<ShootingStarsProps> = ({ 
  className = '', 
  starCount = 8 
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();
  const starsRef = useRef<Star[]>([]);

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

    // Star colors matching the categories
    const colors = [
      '#FFD700', // gold
      '#FF4444', // red  
      '#4169E1', // blue
      '#FF69B4', // pink
      '#32CD32', // green
      '#C0C0C0'  // silver
    ];

    const createStar = (): Star => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 4;
      
      return {
        x: Math.random() * (width + 200) - 100,
        y: Math.random() * (height + 200) - 100,
        length: 20 + Math.random() * 80,
        speed,
        opacity: 0.3 + Math.random() * 0.7,
        color: colors[Math.floor(Math.random() * colors.length)],
        angle
      };
    };

    // Initialize stars
    starsRef.current = Array.from({ length: starCount }, createStar);

    const drawStar = (star: Star) => {
      ctx.save();
      
      // Set up gradient for trail effect
      const gradient = ctx.createLinearGradient(
        star.x,
        star.y,
        star.x - Math.cos(star.angle) * star.length,
        star.y - Math.sin(star.angle) * star.length
      );
      
      gradient.addColorStop(0, `${star.color}${Math.floor(star.opacity * 255).toString(16).padStart(2, '0')}`);
      gradient.addColorStop(1, `${star.color}00`);

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';

      // Draw the star trail
      ctx.beginPath();
      ctx.moveTo(star.x, star.y);
      ctx.lineTo(
        star.x - Math.cos(star.angle) * star.length,
        star.y - Math.sin(star.angle) * star.length
      );
      ctx.stroke();

      // Draw the bright star head
      ctx.fillStyle = star.color;
      ctx.shadowColor = star.color;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(star.x, star.y, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const updateStar = (star: Star) => {
      // Move star
      star.x += Math.cos(star.angle) * star.speed;
      star.y += Math.sin(star.angle) * star.speed;

      // Reset star if it goes off screen
      if (star.x > width + 100 || star.y > height + 100 || star.x < -100 || star.y < -100) {
        Object.assign(star, createStar());
      }
    };

    const animate = () => {
      // Clear canvas with slight transparency for trail effect
      ctx.fillStyle = 'rgba(0, 0, 0, 0.02)';
      ctx.fillRect(0, 0, width, height);

      // Update and draw stars
      starsRef.current.forEach(star => {
        updateStar(star);
        drawStar(star);
      });

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [starCount]);

  return (
    <canvas
      ref={canvasRef}
      className={`fixed inset-0 pointer-events-none z-10 ${className}`}
    />
  );
};
