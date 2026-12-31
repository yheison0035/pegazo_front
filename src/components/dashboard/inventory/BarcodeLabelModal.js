'use client';

import { useMemo, useState } from 'react';
import { XMarkIcon, TagIcon, PrinterIcon } from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import useProducts from '@/lib/api/hooks/useProducts';
import {
  generateInternalBarcode,
  isValidForFormat,
  BARCODE_FORMATS,
} from '@/utils/barcode';
import {
  mergeTemplate,
  labelStyles,
  labelCellHtml,
  expandLabels,
  printLabels,
} from '@/utils/labels';

// Modal para GENERAR el código de barras de un producto e IMPRIMIR su etiqueta
// en la impresora térmica (1 o 2 columnas según el papel). El código se guarda
// en el producto (Inventory.barcode): el POS ya lo lee al escanear, así que la
// etiqueta impresa sirve para cobrar.
//
// El diseño de la etiqueta (posición de los campos, fuentes, nombre de tienda,
// guardado por empresa) llega en la fase del diseñador; aquí va la plantilla por
// defecto (nombre arriba, código al medio, precio abajo) con los ajustes de
// impresión esenciales.
export default function BarcodeLabelModal({ product, onClose, onSaved }) {
  const { updateProduct } = useProducts();

  const [code, setCode] = useState(product?.barcode || '');
  const [savedCode, setSavedCode] = useState(product?.barcode || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // Ajustes de impresión (plantilla por defecto + lo editable en esta fase).
  const [tpl, setTpl] = useState(() => mergeTemplate());
  const [copies, setCopies] = useState(1);

  const name = product?.name || '';
  const price = product?.salePrice ?? 0;
  const formatOk = isValidForFormat(code, tpl.format);
  const isSaved = code.trim() && code.trim() === savedCode;

  const set = (patch) => setTpl((p) => ({ ...p, ...patch }));

  // Vista previa WYSIWYG: usa el MISMO builder que la impresión.
  const previewHtml = useMemo(() => {
    const label = { name, code: formatOk ? code.trim() : '', price };
    return `<style>${labelStyles(tpl)}</style>${labelCellHtml(label, tpl)}`;
  }, [name, code, price, formatOk, tpl]);

  if (!product) return null;

  const persist = async (value) => {
    setSaving(true);
    setError('');
    try {
      await updateProduct(product.id, { barcode: value });
      setSavedCode(value);
      onSaved?.();
    } catch (e) {
      setError(
        e?.message ||
          'No se pudo guardar el código (¿quizá ya lo tiene otro producto?).',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleGenerate = async () => {
    const value = generateInternalBarcode(product.id);
    setCode(value);
    await persist(value);
  };

  const handleSaveManual = async () => {
    const value = code.trim();
    if (!value || !isValidForFormat(value, tpl.format)) return;
    await persist(value);
  };

  const handlePrint = () => {
    if (!formatOk) return;
    printLabels(
      expandLabels([{ name, code: code.trim(), price, copies }]),
      tpl,
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-3 pt-[5vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-orange-600 to-[#111827] px-6 py-4 text-white">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/70">
              <TagIcon className="h-4 w-4" /> Código de barras y etiqueta
            </p>
            <h2 className="truncate text-lg font-bold">{name}</h2>
          </div>
          <button onClick={onClose} className="flex-none" aria-label="Cerrar">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto px-6 py-5 md:grid-cols-2">
          {/* --- Columna de ajustes --- */}
          <div className="flex flex-col gap-4">
            {/* Código */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Código del producto
              </label>
              <div className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Sin código"
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                />
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleGenerate}
                  loading={saving}
                >
                  Generar
                </Button>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <span className="text-xs text-gray-500">
                  {!code.trim()
                    ? 'Genera un código único o escribe el tuyo.'
                    : !formatOk
                      ? `Código no válido para ${tpl.format}.`
                      : isSaved
                        ? 'Código guardado. El POS ya lo reconoce al escanear.'
                        : 'Sin guardar: guárdalo para poder escanearlo en el POS.'}
                </span>
                {code.trim() && formatOk && !isSaved && (
                  <Button
                    variant="add"
                    size="sm"
                    onClick={handleSaveManual}
                    loading={saving}
                  >
                    Guardar
                  </Button>
                )}
              </div>
              {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
            </div>

            {/* Simbología */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Tipo de código
              </label>
              <select
                value={tpl.format}
                onChange={(e) => set({ format: e.target.value })}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
              >
                {BARCODE_FORMATS.map((f) => (
                  <option key={f} value={f}>
                    {f}
                    {f === 'CODE128' ? ' (recomendado)' : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* Columnas del papel */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Columnas del papel
              </label>
              <div className="flex gap-2">
                {[1, 2].map((n) => (
                  <button
                    key={n}
                    onClick={() => set({ columns: n })}
                    className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      tpl.columns === n
                        ? 'border-orange-500 bg-orange-50 text-orange-700'
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    {n} columna{n > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>

            {/* Tamaño de etiqueta */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Ancho (mm)
                </label>
                <input
                  type="number"
                  min={10}
                  max={82}
                  value={tpl.labelWidthMm}
                  onChange={(e) =>
                    set({ labelWidthMm: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-semibold text-gray-700">
                  Alto (mm)
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={tpl.labelHeightMm}
                  onChange={(e) =>
                    set({ labelHeightMm: Number(e.target.value) || 0 })
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Copias */}
            <div>
              <label className="mb-1 block text-sm font-semibold text-gray-700">
                Cantidad de etiquetas
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={copies}
                onChange={(e) =>
                  setCopies(
                    Math.max(1, Math.min(500, Number(e.target.value) || 1)),
                  )
                }
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none"
              />
            </div>

            {/* Campos visibles */}
            <div className="flex flex-wrap gap-3 text-sm text-gray-700">
              {[
                ['showName', 'Nombre'],
                ['showValue', 'Número'],
                ['showPrice', 'Precio'],
              ].map(([key, lbl]) => (
                <label key={key} className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={tpl[key]}
                    onChange={(e) => set({ [key]: e.target.checked })}
                  />
                  {lbl}
                </label>
              ))}
            </div>
          </div>

          {/* --- Columna de vista previa --- */}
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm font-semibold text-gray-700">Vista previa</p>
            <div className="flex w-full flex-1 items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4">
              <div
                className="bg-white shadow-sm"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            </div>
            <p className="text-center text-xs text-gray-400">
              La impresora va instalada en el sistema; el tamaño del rollo se
              configura en su driver. Aquí maquetamos {tpl.columns} columna
              {tpl.columns > 1 ? 's' : ''}.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-6 py-4">
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button
            variant="primary"
            icon={PrinterIcon}
            onClick={handlePrint}
            disabled={!formatOk}
          >
            Imprimir etiquetas
          </Button>
        </div>
      </div>
    </div>
  );
}
