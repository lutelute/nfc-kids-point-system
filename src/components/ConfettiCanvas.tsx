import { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'coin' | 'rect' | 'star';
  life: number;
  maxLife: number;
}

const COLORS = ['#fbbf24', '#fde047', '#34d399', '#38bdf8', '#fb7185', '#a78bfa', '#ffffff'];

export function ConfettiCanvas({ burstKey, intense = false }: { burstKey: number; intense?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (burstKey === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = intense ? 110 : 52;
    const origins = intense
      ? [
          { x: w * 0.25, y: h * 0.45 },
          { x: w * 0.5, y: h * 0.35 },
          { x: w * 0.75, y: h * 0.45 },
        ]
      : [{ x: w * 0.5, y: h * 0.32 }];

    for (let i = 0; i < count; i++) {
      const origin = origins[i % origins.length];
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * (intense ? 11 : 7.5);
      const roll = Math.random();
      particlesRef.current.push({
        x: origin.x + (Math.random() - 0.5) * 40,
        y: origin.y + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (intense ? 5.5 : 4),
        size: roll < 0.35 ? 9 + Math.random() * 6 : 6 + Math.random() * 6,
        color: roll < 0.35 ? '#fbbf24' : COLORS[Math.floor(Math.random() * COLORS.length)],
        rotation: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.24,
        shape: roll < 0.35 ? 'coin' : roll < 0.65 ? 'star' : 'rect',
        life: 0,
        maxLife: 70 + Math.random() * 55,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, w, h);
      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        if (p.life >= p.maxLife) continue;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.24; // gravity
        p.vx *= 0.99;
        p.rotation += p.vRot;

        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);

        if (p.shape === 'coin') {
          ctx.fillStyle = '#fbbf24';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 0.65, p.size * Math.abs(Math.cos(p.rotation)), 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else if (p.shape === 'star') {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          for (let s = 0; s < 5; s++) {
            const a = (s * 4 * Math.PI) / 5 - Math.PI / 2;
            const r = p.size * 0.7;
            if (s === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        }
        ctx.restore();
        next.push(p);
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
      }
    };

    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(animate);
    }

    return () => {
      if (rafRef.current !== null && particlesRef.current.length === 0) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [burstKey, intense]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      aria-hidden="true"
    />
  );
}
