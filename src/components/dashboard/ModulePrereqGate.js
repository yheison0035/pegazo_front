'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircleIcon,
  ArrowRightIcon,
  SparklesIcon,
} from '@heroicons/react/24/solid';
import useModulePrereqs from '@/hooks/useModulePrereqs';

// Deriva la clave del módulo (segmento tras /dashboard) para buscar prereqs.
function moduleKeyFromPath(pathname) {
  const parts = (pathname || '').split('/').filter(Boolean);
  const i = parts.indexOf('dashboard');
  return i >= 0 ? parts[i + 1] || '' : '';
}

// Envuelve el contenido de un módulo. Si al cliente le faltan prerequisitos de
// datos (p. ej. una sede antes de poder vender), muestra un modal con la lista
// de lo que falta y botones para ir a crearlo, y bloquea el módulo hasta que
// esté todo listo. Se monta una sola vez en DashboardShell alrededor de
// {children}; se auto-desactiva en módulos sin prerequisitos.
export default function ModulePrereqGate({ children }) {
  const pathname = usePathname();
  const moduleKey = useMemo(() => moduleKeyFromPath(pathname), [pathname]);
  const { loading, items, missing, doneCount, total, hasPrereqs, mode } =
    useModulePrereqs(moduleKey);

  // Guía SUAVE: el usuario puede "continuar de todos modos" y no se le insiste
  // de nuevo en la misma sesión (se recuerda por módulo).
  const dismissKey = `pegazo:prereqSoftDismiss:${moduleKey}`;
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    try {
      setDismissed(sessionStorage.getItem(dismissKey) === '1');
    } catch {
      setDismissed(false);
    }
  }, [dismissKey]);
  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(dismissKey, '1');
    } catch {
      /* almacenamiento no disponible */
    }
  };

  const isSoft = mode === 'soft';
  const missingNow = hasPrereqs && !loading && missing.length > 0;
  // Solo el modo duro bloquea (difumina) el módulo; el suave es recomendación.
  const blocked = missingNow && !isSoft;
  const open = missingNow && (!isSoft || !dismissed);

  return (
    <>
      <div
        className={
          blocked
            ? 'pointer-events-none select-none blur-[3px] saturate-50'
            : undefined
        }
        aria-hidden={blocked || undefined}
      >
        {children}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[120] flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={isSoft ? dismiss : undefined}
          >
            <motion.div
              className="w-full max-w-lg overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 28, scale: 0.98 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Encabezado */}
              <div className="bg-gradient-to-br from-orange-500 to-amber-500 px-6 py-5 text-white">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide">
                  <SparklesIcon className="h-3.5 w-3.5" />{' '}
                  {isSoft ? 'Recomendación' : 'Primeros pasos'}
                </span>
                <h2 className="mt-2 text-xl font-extrabold leading-tight">
                  {isSoft ? 'Te recomendamos esto primero' : 'Antes de empezar aquí'}
                </h2>
                <p className="mt-1 text-sm text-white/90">
                  {isSoft
                    ? 'No es obligatorio, pero te ayuda a mantener todo ordenado desde el inicio.'
                    : 'Para usar este módulo primero necesitas crear esto. Te llevamos paso a paso.'}
                </p>
                {/* Barra de progreso */}
                <div className="mt-3 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/25">
                    <motion.div
                      className="h-full rounded-full bg-white"
                      initial={{ width: 0 }}
                      animate={{
                        width: total ? `${(doneCount / total) * 100}%` : '0%',
                      }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    />
                  </div>
                  <span className="text-xs font-bold tabular-nums text-white/90">
                    {doneCount}/{total}
                  </span>
                </div>
              </div>

              {/* Lista de pasos */}
              <ul className="divide-y divide-gray-100 px-3 py-2">
                {items.map((it, idx) => {
                  const Icon = it.icon;
                  return (
                    <motion.li
                      key={it.key}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.06 * idx + 0.1, duration: 0.25 }}
                      className="flex items-center gap-3 px-3 py-3"
                    >
                      <span
                        className={`flex h-10 w-10 flex-none items-center justify-center rounded-xl ${
                          it.done
                            ? 'bg-emerald-50 text-emerald-600'
                            : 'bg-orange-50 text-orange-600'
                        }`}
                      >
                        {it.done ? (
                          <CheckCircleIcon className="h-6 w-6" />
                        ) : Icon ? (
                          <Icon className="h-5 w-5" />
                        ) : (
                          <span className="text-sm font-extrabold">
                            {idx + 1}
                          </span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-bold ${
                            it.done
                              ? 'text-gray-400 line-through'
                              : 'text-gray-800'
                          }`}
                        >
                          Agregar {it.label}
                        </p>
                        {!it.done && (
                          <p className="mt-0.5 text-xs leading-snug text-gray-500">
                            {it.description}
                          </p>
                        )}
                      </div>
                      {it.done ? (
                        <span className="flex-none text-xs font-bold text-emerald-600">
                          Listo
                        </span>
                      ) : (
                        <Link
                          href={it.route}
                          className="inline-flex flex-none items-center gap-1 rounded-xl bg-orange-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-orange-700"
                        >
                          {it.cta} <ArrowRightIcon className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </motion.li>
                  );
                })}
              </ul>

              <div className="border-t border-gray-100 bg-gray-50 px-6 py-3">
                <p className="text-center text-xs text-gray-500">
                  Cuando lo completes, vuelve aquí y continuamos. La lista se
                  actualiza sola.
                </p>
                {isSoft && (
                  <button
                    type="button"
                    onClick={dismiss}
                    className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                  >
                    Continuar de todos modos
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
