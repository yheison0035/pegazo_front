'use client';

// Gorro de Navidad decorativo para posar sobre un logo. SVG puro (nitido a
// cualquier tamano), aria-hidden y pointer-events-none para que nunca estorbe.
// El contenedor del logo debe ser `relative`; este gorro se posiciona `absolute`
// y se coloca/gira con `className` y `style` desde cada uso.
export default function SantaHat({ size = 34, className = '', style }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 64 64"
      width={size}
      height={size}
      className={`pointer-events-none absolute select-none ${className}`}
      style={style}
    >
      {/* Cuerpo del gorro (rojo), caido hacia la derecha */}
      <path d="M5 45 C 9 22, 30 7, 55 13 C 47 24, 34 34, 19 45 Z" fill="#D7262B" />
      {/* Brillo sutil */}
      <path
        d="M6 44 C 12 26, 28 14, 47 15 C 38 24, 28 33, 20 44 Z"
        fill="#EE4B4F"
        opacity="0.5"
      />
      {/* Borde de piel (blanco) */}
      <rect x="2" y="41" width="27" height="11" rx="5.5" fill="#FFFFFF" />
      {/* Pompon */}
      <circle cx="55" cy="12" r="7.5" fill="#FFFFFF" />
    </svg>
  );
}
