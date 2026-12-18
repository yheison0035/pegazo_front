'use client';

// Fondo navideño sutil: luces de Navidad desenfocadas (bokeh) en rojo, verde y
// dorado. Muy difuminadas y a baja opacidad para que se lean como ambiente, no
// como adorno chillón. aria-hidden y pointer-events-none: nunca estorba.
// Pensado para ir DETRÁS del contenido de una sección oscura (ancestro relativo).
export default function ChristmasGlow({ className = '' }) {
  const lights = [
    { top: '12%', left: '8%', size: 150, color: 'rgba(220,38,38,0.22)' }, // rojo
    { top: '62%', left: '18%', size: 120, color: 'rgba(16,185,129,0.18)' }, // verde
    { top: '24%', left: '82%', size: 160, color: 'rgba(245,195,80,0.20)' }, // dorado
    { top: '72%', left: '70%', size: 130, color: 'rgba(220,38,38,0.16)' }, // rojo
    { top: '46%', left: '48%', size: 110, color: 'rgba(16,185,129,0.14)' }, // verde
  ];
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {lights.map((l, i) => (
        <span
          key={i}
          className="pz-glow absolute rounded-full"
          style={{
            top: l.top,
            left: l.left,
            width: `${l.size}px`,
            height: `${l.size}px`,
            background: l.color,
            filter: 'blur(44px)',
            animationDelay: `${i * 0.9}s`,
          }}
        />
      ))}
      <style>{`
        .pz-glow { will-change: opacity, transform; animation: pzGlow 5.5s ease-in-out infinite alternate; }
        @keyframes pzGlow {
          from { opacity: 0.65; transform: scale(0.96); }
          to   { opacity: 1;    transform: scale(1.06); }
        }
        @media (prefers-reduced-motion: reduce) { .pz-glow { animation: none; } }
      `}</style>
    </div>
  );
}
