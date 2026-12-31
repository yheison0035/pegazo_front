'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  XMarkIcon,
  TagIcon,
  PrinterIcon,
  MagnifyingGlassIcon,
  TrashIcon,
  PlusIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/authContext';
import useProducts from '@/lib/api/hooks/useProducts';
import { quickEditProduct } from '@/lib/api/routes/inventory';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';
import usePermissions from '@/hooks/usePermissions';
import { generateInternalBarcode, isValidForFormat } from '@/utils/barcode';
import {
  mergeTemplate,
  labelStyles,
  labelCellHtml,
  expandLabels,
  printLabels,
} from '@/utils/labels';
import { formatCOP } from '@/lib/api/utils/utils';

// Modal para imprimir etiquetas de VARIOS productos de una (un pedido entero,
// una reposición). Reutiliza la plantilla guardada de la empresa y el motor de
// impresión por columnas. El buscador evita el límite de la paginación de la
// tabla: se busca y se agrega lo que haga falta, con cantidad por producto.
export default function BatchLabelsModal({ onClose, onProductUpdated }) {
  const { getProducts } = useProducts();
  const { usuario } = useAuth();
  const { can } = usePermissions();
  const canEdit = can('inventory', 'edit');

  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 350);
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);

  // Filas a imprimir: { id, name, code, price, copies }.
  const [rows, setRows] = useState([]);
  const [generatingId, setGeneratingId] = useState(null);

  const [tpl, setTpl] = useState(() =>
    mergeTemplate(usuario?.company?.labelConfig),
  );

  // Busca productos por nombre (incluye code/precio en la respuesta).
  useEffect(() => {
    const term = debounced.trim();
    if (term.length < 2) {
      setResults([]);
      return;
    }
    let cancelled = false;
    setSearching(true);
    (async () => {
      try {
        const res = await getProducts({ name: term, limit: 12, page: 1 });
        if (!cancelled) setResults(res?.data || []);
      } catch {
        if (!cancelled) setResults([]);
      } finally {
        if (!cancelled) setSearching(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [debounced, getProducts]);

  const addProduct = (p) => {
    setRows((prev) => {
      if (prev.some((r) => r.id === p.id)) return prev;
      return [
        ...prev,
        {
          id: p.id,
          name: p.name,
          code: p.barcode || '',
          price: p.salePrice ?? 0,
          copies: 1,
        },
      ];
    });
    setQuery('');
    setResults([]);
  };

  const setCopies = (id, value) =>
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, copies: Math.max(1, Math.min(500, Number(value) || 1)) }
          : r,
      ),
    );

  const removeRow = (id) =>
    setRows((prev) => prev.filter((r) => r.id !== id));

  // Genera y guarda el código de un producto que aún no lo tiene.
  const generateFor = async (id) => {
    setGeneratingId(id);
    try {
      const code = generateInternalBarcode(id);
      await quickEditProduct(id, { barcode: code });
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, code } : r)));
      onProductUpdated?.();
    } catch {
      /* el error de unicidad es improbable (código derivado del id) */
    } finally {
      setGeneratingId(null);
    }
  };

  const validRows = rows.filter((r) => isValidForFormat(r.code, tpl.format));
  const totalLabels = validRows.reduce((a, r) => a + (Number(r.copies) || 0), 0);
  const missing = rows.length - validRows.length;

  const previewHtml = useMemo(() => {
    const first = validRows[0];
    if (!first) return '';
    return `<style>${labelStyles(tpl)}</style>${labelCellHtml(first, tpl)}`;
  }, [validRows, tpl]);

  const handlePrint = () => {
    if (!totalLabels) return;
    printLabels(expandLabels(validRows), tpl);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-3 pt-[4vh] backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-orange-600 to-[#111827] px-6 py-4 text-white">
          <div className="min-w-0">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-white/70">
              <TagIcon className="h-4 w-4" /> Etiquetas por lote
            </p>
            <h2 className="truncate text-lg font-bold">
              Imprimir varios productos
            </h2>
          </div>
          <button onClick={onClose} className="flex-none" aria-label="Cerrar">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-6 py-5">
          {/* Buscador */}
          <div className="relative">
            <div className="flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 focus-within:border-orange-400">
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar producto por nombre…"
                className="flex-1 text-sm focus:outline-none"
                autoFocus
              />
            </div>
            {query.trim().length >= 2 && (
              <div className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
                {searching && results.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-gray-400">Buscando…</p>
                ) : results.length === 0 ? (
                  <p className="px-3 py-2 text-sm text-gray-400">
                    Sin resultados.
                  </p>
                ) : (
                  results.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => addProduct(p)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-orange-50"
                    >
                      <span className="min-w-0 truncate">{p.name}</span>
                      <span className="flex-none text-xs text-gray-400">
                        {p.barcode ? p.barcode : 'sin código'} ·{' '}
                        {formatCOP(p.salePrice ?? 0)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Lista de filas */}
          {rows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-4 py-10 text-center text-sm text-gray-400">
              Busca y agrega productos para imprimir sus etiquetas.
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-gray-100 rounded-2xl border border-gray-200">
              {rows.map((r) => {
                const ok = isValidForFormat(r.code, tpl.format);
                return (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 px-3 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-gray-800">
                        {r.name}
                      </p>
                      <p className="truncate text-xs text-gray-400">
                        {r.code ? (
                          r.code
                        ) : (
                          <span className="text-amber-600">
                            sin código — no se imprimirá
                          </span>
                        )}{' '}
                        · {formatCOP(r.price)}
                      </p>
                    </div>
                    {!r.code && canEdit && (
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={PlusIcon}
                        loading={generatingId === r.id}
                        onClick={() => generateFor(r.id)}
                      >
                        Generar
                      </Button>
                    )}
                    <input
                      type="number"
                      min={1}
                      max={500}
                      value={r.copies}
                      disabled={!ok}
                      onChange={(e) => setCopies(r.id, e.target.value)}
                      className="w-16 rounded-lg border border-gray-300 px-2 py-1.5 text-center text-sm focus:border-orange-400 focus:outline-none disabled:bg-gray-50 disabled:text-gray-300"
                      aria-label="Cantidad"
                    />
                    <button
                      onClick={() => removeRow(r.id)}
                      className="rounded p-1.5 text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Quitar"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Opciones + preview */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold text-gray-600">Columnas:</span>
              {[1, 2].map((n) => (
                <button
                  key={n}
                  onClick={() => setTpl((p) => ({ ...p, columns: n }))}
                  className={`rounded-lg border px-3 py-1.5 font-medium transition ${
                    tpl.columns === n
                      ? 'border-orange-500 bg-orange-50 text-orange-700'
                      : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
            {previewHtml && (
              <div
                className="bg-white shadow-sm ring-1 ring-gray-100"
                dangerouslySetInnerHTML={{ __html: previewHtml }}
              />
            )}
          </div>

          <p className="text-xs text-gray-400">
            Se usa el diseño de etiqueta guardado para la empresa. Para cambiar
            el diseño, edítalo desde el botón de código de barras de un producto.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-gray-100 px-6 py-4">
          <span className="text-sm text-gray-500">
            {totalLabels} etiqueta{totalLabels === 1 ? '' : 's'}
            {missing > 0 && (
              <span className="text-amber-600">
                {' '}
                · {missing} sin código
              </span>
            )}
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cerrar
            </Button>
            <Button
              variant="primary"
              icon={PrinterIcon}
              onClick={handlePrint}
              disabled={!totalLabels}
            >
              Imprimir {totalLabels || ''} etiquetas
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
