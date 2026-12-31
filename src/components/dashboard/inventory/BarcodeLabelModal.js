'use client';

import { useMemo, useState } from 'react';
import {
  XMarkIcon,
  TagIcon,
  PrinterIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  CheckIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/authContext';
import { useToast } from '@/context/toastContext';
import { quickEditProduct } from '@/lib/api/routes/inventory';
import { updateLabelConfig } from '@/lib/api/routes/company';
import {
  generateInternalBarcode,
  generateVariantBarcode,
  isValidForFormat,
  BARCODE_FORMATS,
} from '@/utils/barcode';
import {
  mergeTemplate,
  labelStyles,
  labelCellHtml,
  expandLabels,
  printLabels,
  downloadLabelPngFile,
  downloadLabelSvgFile,
} from '@/utils/labels';

const FIELD_LABELS = { name: 'Nombre', barcode: 'Código', price: 'Precio' };

// Modal para generar el código de barras de un producto, DISEÑAR su etiqueta y
// IMPRIMIRLA en la térmica (1 o 2 columnas). El diseño se guarda por empresa
// (Company.labelConfig) y llega en /auth/me, así que todos los terminales
// imprimen con la misma plantilla sin pedir nada extra.
export default function BarcodeLabelModal({ product, onClose, onSaved }) {
  const { usuario, setUsuario } = useAuth();
  const toast = useToast();

  const canDesign = ['SUPER_ADMIN', 'ADMIN'].includes(usuario?.role);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savingTpl, setSavingTpl] = useState(false);

  // Variantes por color del producto. Si hay varios colores, el código de
  // barras vive POR COLOR para que al escanear salga el color exacto.
  const variants = Array.isArray(product?.variants)
    ? product.variants.filter((v) => v && v.isActive !== false)
    : [];
  const isGenericColor = (c) =>
    !c ||
    ['UNICO', 'ÚNICO', 'N/A', '-', 'DEFAULT', 'ESTANDAR', 'ESTÁNDAR'].includes(
      String(c).trim().toUpperCase(),
    );
  const isMultiColor =
    variants.length > 1 ||
    variants.some((v) => !isGenericColor(v.color) || v.size);
  const colorLabel = (v) =>
    v
      ? [isGenericColor(v.color) ? null : v.color, v.size]
          .filter(Boolean)
          .join(' · ')
      : '';

  // Modo simple (un color): código a nivel producto.
  const [code, setCode] = useState(product?.barcode || '');
  const [savedCode, setSavedCode] = useState(product?.barcode || '');

  // Modo multicolor: código por variante (color). Mapa { [variantId]: code }.
  const [variantCodes, setVariantCodes] = useState(() =>
    Object.fromEntries(variants.map((v) => [v.id, v.barcode || ''])),
  );
  const [savedVariantCodes, setSavedVariantCodes] = useState(() =>
    Object.fromEntries(variants.map((v) => [v.id, v.barcode || ''])),
  );
  const [activeId, setActiveId] = useState(variants[0]?.id ?? null);

  // Plantilla: parte de la guardada por la empresa (o los defaults).
  const [tpl, setTpl] = useState(() =>
    mergeTemplate(usuario?.company?.labelConfig),
  );
  const [copies, setCopies] = useState(1);

  const name = product?.name || '';
  const price = product?.salePrice ?? 0;

  // Nombre y código EFECTIVOS (multicolor usa el color activo).
  const activeVariant = variants.find((v) => v.id === activeId) || null;
  const activeColor = colorLabel(activeVariant);
  const effName =
    isMultiColor && activeColor ? `${name} · ${activeColor}` : name;
  const effCode = isMultiColor ? variantCodes[activeId] || '' : code;
  const formatOk = isValidForFormat(effCode, tpl.format);
  const savedForActive = isMultiColor
    ? savedVariantCodes[activeId] || ''
    : savedCode;
  const isSaved = effCode.trim() && effCode.trim() === savedForActive;

  const set = (patch) => setTpl((p) => ({ ...p, ...patch }));

  // Mueve un campo (name/barcode/price) en el orden vertical.
  const moveField = (key, dir) => {
    setTpl((p) => {
      const order = [...(p.order || ['name', 'barcode', 'price'])];
      const i = order.indexOf(key);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= order.length) return p;
      [order[i], order[j]] = [order[j], order[i]];
      return { ...p, order };
    });
  };

  const previewHtml = useMemo(() => {
    const label = { name: effName, code: formatOk ? effCode.trim() : '', price };
    return `<style>${labelStyles(tpl)}</style>${labelCellHtml(label, tpl)}`;
  }, [effName, effCode, price, formatOk, tpl]);

  if (!product) return null;

  // Guarda un payload parcial (barcode de producto o variantBarcodes). Devuelve
  // true si se guardó, false si hubo error (lo muestra en la UI).
  const persist = async (payload) => {
    setSaving(true);
    setError('');
    try {
      await quickEditProduct(product.id, payload);
      onSaved?.();
      return true;
    } catch (e) {
      setError(
        e?.message ||
          'No se pudo guardar el código (¿quizá ya lo tiene otro producto o color?).',
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  // --- Modo simple (un color): código a nivel producto ---
  const persistProduct = async (value) => {
    const ok = await persist({ barcode: value });
    if (ok) setSavedCode(value);
  };
  const handleGenerate = async () => {
    const value = generateInternalBarcode(product.id);
    setCode(value);
    await persistProduct(value);
  };
  const handleSaveManual = async () => {
    const value = code.trim();
    if (!value || !isValidForFormat(value, tpl.format)) return;
    await persistProduct(value);
  };

  // --- Modo multicolor: código por variante (color) ---
  const setVariantCode = (id, value) =>
    setVariantCodes((m) => ({ ...m, [id]: value }));
  const handleGenerateActive = async () => {
    if (activeId == null) return;
    const value = generateVariantBarcode(activeId);
    setVariantCode(activeId, value);
    const ok = await persist({
      variantBarcodes: [{ variantId: activeId, barcode: value }],
    });
    if (ok) setSavedVariantCodes((m) => ({ ...m, [activeId]: value }));
  };
  const handleSaveActive = async () => {
    const value = (variantCodes[activeId] || '').trim();
    if (!value || !isValidForFormat(value, tpl.format)) return;
    const ok = await persist({
      variantBarcodes: [{ variantId: activeId, barcode: value }],
    });
    if (ok) setSavedVariantCodes((m) => ({ ...m, [activeId]: value }));
  };
  const handleGenerateAll = async () => {
    const next = { ...variantCodes };
    const batch = [];
    for (const v of variants) {
      if (!(next[v.id] || '').trim()) {
        const value = generateVariantBarcode(v.id);
        next[v.id] = value;
        batch.push({ variantId: v.id, barcode: value });
      }
    }
    if (!batch.length) return;
    setVariantCodes(next);
    const ok = await persist({ variantBarcodes: batch });
    if (ok)
      setSavedVariantCodes((m) => {
        const copy = { ...m };
        for (const b of batch) copy[b.variantId] = b.barcode;
        return copy;
      });
  };

  // Guarda el DISEÑO como plantilla de la empresa y lo refleja en la sesión
  // actual (contexto + localStorage) para no tener que volver a entrar.
  const handleSaveDesign = async () => {
    setSavingTpl(true);
    try {
      const res = await updateLabelConfig(tpl);
      const saved = res?.data || tpl;
      setTpl(mergeTemplate(saved));
      if (usuario) {
        const next = {
          ...usuario,
          company: { ...usuario.company, labelConfig: saved },
        };
        setUsuario(next);
        try {
          localStorage.setItem('usuario', JSON.stringify(next));
        } catch {
          /* sin persistencia local no pasa nada */
        }
      }
      toast.show({ type: 'success', message: 'Diseño de etiqueta guardado.' });
    } catch (e) {
      toast.show({
        type: 'error',
        message: e?.message || 'No se pudo guardar el diseño.',
      });
    } finally {
      setSavingTpl(false);
    }
  };

  const handlePrint = () => {
    if (!formatOk) return;
    printLabels(
      expandLabels([{ name: effName, code: effCode.trim(), price, copies }]),
      tpl,
    );
  };
  // Imprime una etiqueta por cada color que ya tenga código (modo multicolor).
  const handlePrintAll = () => {
    const rows = variants
      .filter((v) => (variantCodes[v.id] || '').trim())
      .map((v) => ({
        name: [name, colorLabel(v)].filter(Boolean).join(' · '),
        code: (variantCodes[v.id] || '').trim(),
        price,
        copies,
      }));
    if (!rows.length) return;
    printLabels(expandLabels(rows), tpl);
  };
  const printableColors = variants.filter((v) =>
    (variantCodes[v.id] || '').trim(),
  ).length;

  // --- Descargar la etiqueta como archivo (para la otra plataforma) ---
  // Nombre de archivo seguro: sin tildes ni símbolos, para cualquier sistema.
  const safeFilename = (s) =>
    String(s || 'etiqueta')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60) || 'etiqueta';

  const currentLabel = () => ({
    name: effName,
    code: effCode.trim(),
    price,
  });
  const currentFilename = () =>
    safeFilename(`etiqueta-${name}-${effCode.trim()}`);

  const handleDownloadPng = async () => {
    if (!formatOk) return;
    try {
      await downloadLabelPngFile(currentLabel(), tpl, currentFilename());
      toast.show({ type: 'success', message: 'Etiqueta descargada (PNG).' });
    } catch {
      // Si el navegador bloquea el PNG, cae al SVG (siempre funciona).
      try {
        downloadLabelSvgFile(currentLabel(), tpl, currentFilename());
        toast.show({ type: 'success', message: 'Etiqueta descargada (SVG).' });
      } catch {
        toast.show({
          type: 'error',
          message: 'No se pudo descargar la etiqueta.',
        });
      }
    }
  };

  const handleDownloadSvg = () => {
    if (!formatOk) return;
    downloadLabelSvgFile(currentLabel(), tpl, currentFilename());
    toast.show({ type: 'success', message: 'Etiqueta descargada (SVG).' });
  };

  const field = (label, child) => (
    <div>
      <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </label>
      {child}
    </div>
  );

  const inputCls =
    'w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-3 pt-[4vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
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

        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto px-6 py-5 md:grid-cols-5">
          {/* --- Ajustes (3/5) --- */}
          <div className="flex flex-col gap-5 md:col-span-3">
            {/* Código */}
            <section className="flex flex-col gap-2">
              {isMultiColor ? (
                <>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Código por color
                  </label>
                  <p className="text-xs text-gray-500">
                    Cada color lleva su propio código para que al escanear salga
                    el color exacto.
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {variants.map((v) => {
                      const has = (variantCodes[v.id] || '').trim();
                      return (
                        <button
                          key={v.id}
                          onClick={() => setActiveId(v.id)}
                          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                            v.id === activeId
                              ? 'border-orange-500 bg-orange-50 text-orange-700'
                              : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                          }`}
                        >
                          {isGenericColor(v.color) ? 'Estándar' : v.color}
                          {v.size ? ` · ${v.size}` : ''}
                          {has ? ' ✓' : ''}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={variantCodes[activeId] || ''}
                      onChange={(e) => setVariantCode(activeId, e.target.value)}
                      placeholder="Sin código"
                      className={`flex-1 ${inputCls}`}
                    />
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleGenerateActive}
                      loading={saving}
                    >
                      Generar
                    </Button>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-gray-500">
                      {!effCode.trim()
                        ? 'Genera un código para este color.'
                        : !formatOk
                          ? `Código no válido para ${tpl.format}.`
                          : isSaved
                            ? 'Código guardado. El POS reconoce este color al escanear.'
                            : 'Sin guardar: guárdalo para escanearlo en el POS.'}
                    </span>
                    <div className="flex flex-none gap-2">
                      {effCode.trim() && formatOk && !isSaved && (
                        <Button
                          variant="add"
                          size="sm"
                          onClick={handleSaveActive}
                          loading={saving}
                        >
                          Guardar
                        </Button>
                      )}
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleGenerateAll}
                        loading={saving}
                      >
                        Generar todos
                      </Button>
                    </div>
                  </div>
                  {error && <p className="text-xs text-red-600">{error}</p>}
                </>
              ) : (
                <>
                  {field(
                    'Código del producto',
                    <div className="flex gap-2">
                      <input
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Sin código"
                        className={`flex-1 ${inputCls}`}
                      />
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={handleGenerate}
                        loading={saving}
                      >
                        Generar
                      </Button>
                    </div>,
                  )}
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-gray-500">
                      {!code.trim()
                        ? 'Genera un código único o escribe el tuyo.'
                        : !formatOk
                          ? `Código no válido para ${tpl.format}.`
                          : isSaved
                            ? 'Código guardado. El POS lo reconoce al escanear.'
                            : 'Sin guardar: guárdalo para escanearlo en el POS.'}
                    </span>
                    {code.trim() && formatOk && !isSaved && (
                      <Button
                        variant="add"
                        size="sm"
                        onClick={handleSaveManual}
                        loading={saving}
                      >
                        Guardar código
                      </Button>
                    )}
                  </div>
                  {error && <p className="text-xs text-red-600">{error}</p>}
                </>
              )}
            </section>

            {/* Papel e impresión */}
            <section className="grid grid-cols-2 gap-3">
              {field(
                'Columnas del papel',
                <div className="flex gap-2">
                  {[1, 2].map((n) => (
                    <button
                      key={n}
                      onClick={() => set({ columns: n })}
                      className={`flex-1 rounded-lg border px-2 py-2 text-sm font-medium transition ${
                        tpl.columns === n
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>,
              )}
              {field(
                'Tipo de código',
                <select
                  value={tpl.format}
                  onChange={(e) => set({ format: e.target.value })}
                  className={inputCls}
                >
                  {BARCODE_FORMATS.map((f) => (
                    <option key={f} value={f}>
                      {f}
                      {f === 'CODE128' ? ' (recomendado)' : ''}
                    </option>
                  ))}
                </select>,
              )}
              {field(
                'Ancho (mm)',
                <input
                  type="number"
                  min={10}
                  max={82}
                  value={tpl.labelWidthMm}
                  onChange={(e) =>
                    set({ labelWidthMm: Number(e.target.value) || 0 })
                  }
                  className={inputCls}
                />,
              )}
              {field(
                'Alto (mm)',
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={tpl.labelHeightMm}
                  onChange={(e) =>
                    set({ labelHeightMm: Number(e.target.value) || 0 })
                  }
                  className={inputCls}
                />,
              )}
              {field(
                'Separación (mm)',
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.5}
                  value={tpl.gapMm}
                  onChange={(e) => set({ gapMm: Number(e.target.value) || 0 })}
                  className={inputCls}
                />,
              )}
              {field(
                'Margen interno (mm)',
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.5}
                  value={tpl.paddingMm}
                  onChange={(e) =>
                    set({ paddingMm: Number(e.target.value) || 0 })
                  }
                  className={inputCls}
                />,
              )}
            </section>

            {/* Contenido y orden */}
            <section>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                Contenido y orden
              </label>
              <div className="flex flex-col gap-1.5">
                {(tpl.order || ['name', 'barcode', 'price']).map((key, idx) => {
                  const toggleKey =
                    key === 'name'
                      ? 'showName'
                      : key === 'price'
                        ? 'showPrice'
                        : 'showBarcode';
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between rounded-lg border border-gray-200 px-3 py-1.5"
                    >
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          checked={tpl[toggleKey]}
                          onChange={(e) =>
                            set({ [toggleKey]: e.target.checked })
                          }
                        />
                        {FIELD_LABELS[key]}
                      </label>
                      <div className="flex gap-1">
                        <button
                          onClick={() => moveField(key, -1)}
                          disabled={idx === 0}
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30"
                          aria-label="Subir"
                        >
                          <ArrowUpIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => moveField(key, 1)}
                          disabled={
                            idx === (tpl.order || []).length - 1
                          }
                          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-30"
                          aria-label="Bajar"
                        >
                          <ArrowDownIcon className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
              <label className="mt-2 flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={tpl.showValue}
                  onChange={(e) => set({ showValue: e.target.checked })}
                />
                Mostrar el número bajo las barras
              </label>
            </section>

            {/* Tipografía */}
            <section className="grid grid-cols-3 gap-3">
              {field(
                'Fuente nombre',
                <input
                  type="number"
                  min={5}
                  max={20}
                  value={tpl.nameSize}
                  onChange={(e) =>
                    set({ nameSize: Number(e.target.value) || 0 })
                  }
                  className={inputCls}
                />,
              )}
              {field(
                'Alto barras',
                <input
                  type="number"
                  min={10}
                  max={80}
                  value={tpl.barHeight}
                  onChange={(e) =>
                    set({ barHeight: Number(e.target.value) || 0 })
                  }
                  className={inputCls}
                />,
              )}
              {field(
                'Fuente precio',
                <input
                  type="number"
                  min={5}
                  max={24}
                  value={tpl.priceSize}
                  onChange={(e) =>
                    set({ priceSize: Number(e.target.value) || 0 })
                  }
                  className={inputCls}
                />,
              )}
            </section>

            {/* Nombre de tienda */}
            <section>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={tpl.showStoreName}
                  onChange={(e) =>
                    set({
                      showStoreName: e.target.checked,
                      storeName:
                        e.target.checked && !tpl.storeName
                          ? usuario?.company?.name || ''
                          : tpl.storeName,
                    })
                  }
                />
                Incluir nombre de la tienda (arriba)
              </label>
              {tpl.showStoreName && (
                <input
                  value={tpl.storeName}
                  maxLength={40}
                  onChange={(e) => set({ storeName: e.target.value })}
                  placeholder="Nombre de la tienda"
                  className={`mt-2 ${inputCls}`}
                />
              )}
            </section>

            {/* Cantidad */}
            <section>
              {field(
                'Cantidad de etiquetas a imprimir',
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
                  className={inputCls}
                />,
              )}
            </section>
          </div>

          {/* --- Vista previa (2/5) --- */}
          <div className="flex flex-col items-center gap-3 md:col-span-2">
            <p className="text-sm font-semibold text-gray-700">Vista previa</p>
            <div className="flex w-full flex-1 items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-4">
              <div
                className="bg-white shadow-sm"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            </div>
            {canDesign ? (
              <Button
                variant="outline"
                icon={CheckIcon}
                fullWidth
                onClick={handleSaveDesign}
                loading={savingTpl}
              >
                Guardar diseño para la empresa
              </Button>
            ) : (
              <p className="text-center text-xs text-gray-400">
                El diseño lo define el dueño o administrador; aquí puedes
                ajustarlo solo para esta impresión.
              </p>
            )}
            <p className="text-center text-xs text-gray-400">
              La impresora va instalada en el sistema; el tamaño del rollo se
              configura en su driver. También puedes{' '}
              <span className="font-medium text-gray-500">
                descargar el sticker (PNG o SVG)
              </span>{' '}
              para imprimirlo desde otro programa.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 px-6 py-4">
          {/* Descargar el sticker para llevarlo a otra plataforma de impresión */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              icon={ArrowDownTrayIcon}
              onClick={handleDownloadPng}
              disabled={!formatOk}
              title="Descarga la etiqueta como imagen (PNG) para importarla en otro programa de impresión"
            >
              Descargar PNG
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDownloadSvg}
              disabled={!formatOk}
              title="Descarga la etiqueta en vectorial (SVG), escalable sin perder nitidez"
            >
              SVG
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cerrar
            </Button>
            {isMultiColor && printableColors > 1 && (
              <Button
                variant="outline"
                icon={PrinterIcon}
                onClick={handlePrintAll}
              >
                Imprimir todos los colores
              </Button>
            )}
            <Button
              variant="primary"
              icon={PrinterIcon}
              onClick={handlePrint}
              disabled={!formatOk}
            >
              {isMultiColor ? 'Imprimir este color' : 'Imprimir etiquetas'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
