import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number;
  size: number;
  color: string;
}

const WarpBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const starsRef = useRef<Star[]>([]);
  const timeRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w: number, h: number;
    const starCount = 1200;

    const init = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      starsRef.current = [];
      for (let i = 0; i < starCount; i++) {
        starsRef.current.push({
          x: (Math.random() - 0.5) * 3000,
          y: (Math.random() - 0.5) * 3000,
          z: Math.random() * 2000,
          size: Math.random() * 2 + 0.5,
          color: Math.random() > 0.8 ? "#00f2ff" : "#ffffff",
        });
      }
    };

    const draw = () => {
      ctx.fillStyle = "black";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
      ctx.fillRect(0, 0, w, h);

      timeRef.current += 0.01;
      const wobbleX = Math.sin(timeRef.current * 0.5) * 120;
      const wobbleY = Math.cos(timeRef.current * 0.3) * 80;
      const centerX = w / 2 + wobbleX;
      const centerY = h / 2 + wobbleY;

      for (const s of starsRef.current) {
        s.z -= 25;
        if (s.z <= 0) {
          s.z = 2000;
          s.x = (Math.random() - 0.5) * 3000;
          s.y = (Math.random() - 0.5) * 3000;
        }

        const k = 600 / s.z;
        const px = s.x * k + centerX;
        const py = s.y * k + centerY;
        const kPrev = 600 / (s.z + 80);
        const ppx = s.x * kPrev + centerX;
        const ppy = s.y * kPrev + centerY;

        if (px > 0 && px < w && py > 0 && py < h) {
          const brightness = 1 - s.z / 2000;
          ctx.beginPath();
          ctx.strokeStyle = s.color;
          ctx.lineWidth = brightness * s.size;
          ctx.globalAlpha = brightness;
          ctx.moveTo(px, py);
          ctx.lineTo(ppx, ppy);
          ctx.stroke();

          if (s.z < 1000) {
            ctx.fillStyle = s.color;
            const cSize = brightness * 4;
            ctx.fillRect(px - cSize / 2, py - cSize / 2, cSize, cSize);
          }
        }
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };

    let animId: number;
    init();
    draw();
    window.addEventListener("resize", init);
    return () => {
      window.removeEventListener("resize", init);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-screen h-screen z-[1]"
    />
  );
};

export default WarpBackground;
