'use client';

import { useMemo, useState } from 'react';
import {
  ClipboardDocumentIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';

// Celda "Código de barras" del inventario.
//  - Producto simple: muestra el código y un botón "Copiar".
//  - Producto multicolor: muestra un SELECT con "color — código" por cada
//    variante y copia el código del color elegido. Así, desde la tabla, se ve
//    y se copia el código EXACTO de cada color sin abrir el producto.
const GENERIC_COLORS = [
  'UNICO',
  'ÚNICO',
  'N/A',
  '-',
  'DEFAULT',
  'ESTANDAR',
  'ESTÁNDAR',
];
const isGenericColor = (c) =>
  !c || GENERIC_COLORS.includes(String(c).trim().toUpperCase());

const colorLabel = (v) =>
  [isGenericColor(v?.color) ? 'Estándar' : v.color, v?.size]
    .filter(Boolean)
    .join(' · ') || 'Estándar';

export default function InventoryBarcodeCell({ info }) {
  const options = useMemo(() => {
    const vs = Array.isArray(info?.variants) ? info.variants : [];
    return vs.map((v) => ({
      id: v.id,
      label: colorLabel(v),
      code: String(v?.barcode || '').trim(),
      hasRealColor: !isGenericColor(v?.color) || !!v?.size,
    }));
  }, [info?.variants]);

  const isMultiColor =
    options.length > 1 || options.some((o) => o.hasRealColor);

  const firstWithCode =
    options.find((o) => o.code)?.id ?? options[0]?.id ?? null;
  const [selId, setSelId] = useState(firstWithCode);
  const [copied, setCopied] = useState(false);

  const simpleCode = String(info?.barcode || '').trim();
  const selected = options.find((o) => o.id === selId) || options[0] || null;
  const code = isMultiColor ? selected?.code || '' : simpleCode;

  const doCopy = async () => {
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Fallback para navegadores sin Clipboard API.
      const ta = document.createElement('textarea');
      ta.value = code;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        /* sin portapapeles: no pasa nada */
      }
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Sin ningún código que mostrar.
  const noCode = isMultiColor
    ? options.every((o) => !o.code)
    : !simpleCode;
  if (noCode) {
    return <span className="text-xs text-gray-400">Sin código</span>;
  }

  const copyBtn = (
    <button
      type="button"
      onClick={doCopy}
      disabled={!code}
      title={code ? 'Copiar código de barras' : 'Este color aún no tiene código'}
      className={`inline-flex flex-none items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition ${
        copied
          ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
          : 'border-gray-200 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40'
      }`}
    >
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5" />
      ) : (
        <ClipboardDocumentIcon className="h-3.5 w-3.5" />
      )}
      {copied ? 'Copiado' : 'Copiar'}
    </button>
  );

  if (isMultiColor) {
    return (
      <div className="flex min-w-[15rem] items-center gap-2">
        <select
          value={selId ?? ''}
          onChange={(e) => setSelId(Number(e.target.value))}
          title="Elige el color para ver y copiar su código"
          className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-2 py-1.5 font-mono text-xs text-gray-700 outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
        >
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label} — {o.code || 'sin código'}
            </option>
          ))}
        </select>
        {copyBtn}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-xs text-gray-700">{simpleCode}</span>
      {copyBtn}
    </div>
  );
}
