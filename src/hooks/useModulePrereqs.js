'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  prereqsForModule,
  resolveModulePrereqs,
} from '@/config/modulePrereqs';

// Verifica los prerequisitos de datos de un módulo. Revalida al volver a la
// pestaña (focus/visibilidad) para ir tachando lo que el usuario acaba de crear
// sin tener que recargar. Ante un error de red NO bloquea (da el prereq por
// cumplido) para no dejar atrapado al usuario.
export default function useModulePrereqs(moduleKey) {
  const hasPrereqs = prereqsForModule(moduleKey).length > 0;
  const [loading, setLoading] = useState(hasPrereqs);
  const [items, setItems] = useState([]);

  const check = useCallback(async () => {
    const resources = prereqsForModule(moduleKey);
    if (!resources.length) {
      setItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const results = await Promise.all(
      resources.map(async (r) => {
        let done = true;
        try {
          done = await r.check();
        } catch {
          done = true; // sin conexión: no bloqueamos el módulo
        }
        return {
          key: r.key,
          label: r.label,
          description: r.description,
          route: r.route,
          cta: r.cta,
          icon: r.icon,
          done,
        };
      }),
    );
    setItems(results);
    setLoading(false);
  }, [moduleKey]);

  useEffect(() => {
    check();
  }, [check]);

  // Revalida al volver a la ventana/pestaña (tras ir a crear el prerequisito).
  useEffect(() => {
    if (!hasPrereqs) return undefined;
    const onBack = () => {
      if (document.visibilityState === 'visible') check();
    };
    window.addEventListener('focus', onBack);
    document.addEventListener('visibilitychange', onBack);
    return () => {
      window.removeEventListener('focus', onBack);
      document.removeEventListener('visibilitychange', onBack);
    };
  }, [check, hasPrereqs]);

  const missing = items.filter((i) => !i.done);
  const doneCount = items.length - missing.length;
  const { mode } = resolveModulePrereqs(moduleKey);

  return {
    loading,
    items,
    missing,
    doneCount,
    total: items.length,
    allDone: !loading && items.length > 0 && missing.length === 0,
    hasPrereqs,
    mode, // 'hard' (bloquea) | 'soft' (recomienda) | null
    refetch: check,
  };
}
