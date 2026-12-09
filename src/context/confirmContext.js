'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import ConfirmModal from '@/components/ui/ConfirmModal';

// Sistema único de confirmaciones para TODO el CRM. Reemplaza los window.confirm
// nativos (que se ven como un diálogo gris del navegador, ajeno al diseño) por
// el ConfirmModal del sitio. API basada en promesa para cambiar cada sitio con
// una línea:  if (!(await confirm({ message }))) return;
// Admite las mismas opciones que <ConfirmModal/>: title, message, confirmText,
// cancelText, tone ('danger' | 'primary').

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  // state guarda las opciones del diálogo + si está abierto; se conserva al
  // cerrar para que la animación de salida alcance a correr.
  const [state, setState] = useState(null);
  const resolverRef = useRef(null);

  const confirm = useCallback((opts = {}) => {
    const options = typeof opts === 'string' ? { message: opts } : opts;
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setState({ ...options, open: true });
    });
  }, []);

  const settle = useCallback((result) => {
    setState((s) => (s ? { ...s, open: false } : s));
    const resolve = resolverRef.current;
    resolverRef.current = null;
    if (resolve) resolve(result);
  }, []);

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <ConfirmModal
        open={!!state?.open}
        title={state?.title}
        message={state?.message}
        confirmText={state?.confirmText}
        cancelText={state?.cancelText}
        tone={state?.tone}
        onConfirm={() => settle(true)}
        onCancel={() => settle(false)}
      />
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  // Fallback seguro: si algún árbol quedara fuera del provider, no se rompe
  // (cae al confirm nativo en vez de lanzar).
  if (!ctx) {
    return (opts = {}) => {
      const message = typeof opts === 'string' ? opts : opts?.message;
      return Promise.resolve(window.confirm(message || '¿Confirmar?'));
    };
  }
  return ctx;
}
