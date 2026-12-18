'use client';

import { useMemo } from 'react';

// Nevada decorativa reutilizable (landing, login, CRM). CSS puro y GPU-friendly
// (solo `transform`), pointer-events-none y aria-hidden para que nunca estorbe.
// Determinista (sin Math.random en el render) para no romper la hidratación, y
// respeta prefers-reduced-motion. Da sensación de profundidad variando tamaño,
// opacidad y un ligero desenfoque en los copos grandes, con un vaivén natural.
//
// Por defecto se posiciona `absolute` (cubre al ancestro relativo); con `fixed`
// cubre toda la ventana (ideal para que la nieve caiga por todas las secciones).
export default function SnowField({
  count = 26,
  fixed = false,
  color = '#ffffff',
  glow = true,
  className = '',
}) {
  const flakes = useMemo(() => {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        left: ((i * 97) % 100) + (((i % 5) - 2) * 0.6), // repartido 0–100%
        size: 3 + ((i * 7) % 7), // 3–9 px
        dur: 9 + ((i * 13) % 11), // 9–19 s (caída)
        delay: -((i * 17) % 20), // negativo: ya están cayendo al cargar
        op: 0.25 + ((i * 11) % 40) / 100, // 0.25–0.64
        sway: 10 + ((i * 3) % 26), // 10–35 px (vaivén)
        big: 3 + ((i * 7) % 7) >= 7,
      });
    }
    return arr;
  }, [count]);

  return (
    <div
      aria-hidden
      className={`pointer-events-none overflow-hidden ${
        fixed ? 'fixed' : 'absolute'
      } inset-0 ${className}`}
    >
      {flakes.map((f, i) => (
        <span
          key={i}
          className="pz-fall"
          style={{
            left: `${f.left}%`,
            animationDuration: `${f.dur}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          <span
            className="pz-sway block rounded-full"
            style={{
              width: `${f.size}px`,
              height: `${f.size}px`,
              background: color,
              opacity: f.op,
              filter: f.big ? 'blur(0.6px)' : 'none',
              boxShadow: glow ? `0 0 4px ${color}73` : 'none',
              animationDuration: `${(f.dur / 2).toFixed(1)}s`,
              // propiedad CSS personalizada para el vaivén
              '--sway': `${f.sway}px`,
            }}
          />
        </span>
      ))}
      <style>{`
        .pz-fall {
          position: absolute;
          top: -16px;
          will-change: transform;
          animation: pzFall linear infinite;
        }
        .pz-sway {
          will-change: transform;
          animation: pzSway ease-in-out infinite alternate;
        }
        @keyframes pzFall { to { transform: translateY(112vh); } }
        @keyframes pzSway {
          from { transform: translateX(calc(var(--sway) * -1)); }
          to { transform: translateX(var(--sway)); }
        }
        @media (prefers-reduced-motion: reduce) {
          .pz-fall, .pz-sway { animation: none; }
        }
      `}</style>
    </div>
  );
}
