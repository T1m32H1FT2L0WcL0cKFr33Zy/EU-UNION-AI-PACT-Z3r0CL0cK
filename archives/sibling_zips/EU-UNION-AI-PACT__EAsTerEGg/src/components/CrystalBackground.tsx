import { useEffect, useRef } from "react";

const CrystalBackground = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width: number, height: number;
    const crystalCount = 700;

    class Crystal {
      x = 0; y = 0; size = 0; baseOpacity = 0; speed = 0;
      twinkle = 0; color = ""; vx = 0; vy = 0; parallax = 0;
      offsetX = 0; offsetY = 0;
      constructor() { this.init(); }
      init() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.5;
        this.baseOpacity = Math.random() * 0.4 + 0.2;
        this.speed = Math.random() * 0.03 + 0.01;
        this.twinkle = Math.random() * Math.PI;
        this.color = Math.random() > 0.9 ? "#ffd700" : "#ffffff";
        this.vx = (Math.random() - 0.5) * 0.15;
        this.vy = (Math.random() - 0.5) * 0.15;
        this.parallax = Math.random() * 0.04 + 0.01;
      }
      update(mx: number, my: number) {
        this.x += this.vx; this.y += this.vy;
        if (this.x < 0) this.x = width; if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height; if (this.y > height) this.y = 0;
        this.twinkle += this.speed;
        this.offsetX = (mx - width / 2) * this.parallax;
        this.offsetY = (my - height / 2) * this.parallax;
      }
      draw() {
        const opacity = (Math.sin(this.twinkle) * 0.4 + 0.6) * this.baseOpacity;
        ctx!.save();
        ctx!.globalAlpha = opacity;
        ctx!.fillStyle = this.color;
        ctx!.beginPath();
        ctx!.arc(this.x + this.offsetX, this.y + this.offsetY, this.size / 2, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.restore();
      }
    }

    let crystals: Crystal[] = [];
    let mouseX = 0, mouseY = 0;

    const initCanvas = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      mouseX = width / 2; mouseY = height / 2;
      crystals = [];
      for (let i = 0; i < crystalCount; i++) crystals.push(new Crystal());
    };

    const onMouse = (e: MouseEvent) => {
      mouseX = e.clientX; mouseY = e.clientY;
      if (glowRef.current) {
        glowRef.current.style.setProperty("--x", mouseX + "px");
        glowRef.current.style.setProperty("--y", mouseY + "px");
      }
    };

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      crystals.forEach(c => { c.update(mouseX, mouseY); c.draw(); });
      animId = requestAnimationFrame(animate);
    };

    initCanvas();
    animate();
    window.addEventListener("resize", initCanvas);
    window.addEventListener("mousemove", onMouse);
    return () => {
      window.removeEventListener("resize", initCanvas);
      window.removeEventListener("mousemove", onMouse);
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <>
      <div className="fixed inset-0 bg-background z-[-3]" />
      <div className="fixed inset-0 z-[-2] overflow-hidden pointer-events-none">
        <div
          className="absolute -top-1/2 -left-1/2 w-[200%] h-[200%]"
          style={{
            background: "conic-gradient(from 180deg at 50% 50%, transparent 40%, hsla(207,100%,50%,0.4) 50%, transparent 60%)",
            filter: "blur(80px)",
            animation: "rotate-beam 15s linear infinite, flash-intensity 4s step-end infinite",
            opacity: 0.6,
          }}
        />
      </div>
      <div
        ref={glowRef}
        className="fixed inset-0 pointer-events-none z-[5]"
        style={{
          background: "radial-gradient(circle 400px at var(--x, 50%) var(--y, 50%), hsla(51,100%,50%,0.08), transparent 80%)",
        }}
      />
      <canvas ref={canvasRef} className="fixed inset-0 w-screen h-screen z-[9999] pointer-events-none" />
      <style>{`
        @keyframes rotate-beam { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes flash-intensity { 0%, 80%, 100% { opacity: 0.4; } 82%, 86% { opacity: 1; } 84% { opacity: 0.6; } }
      `}</style>
    </>
  );
};

export default CrystalBackground;
