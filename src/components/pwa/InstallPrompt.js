'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ArrowDownTrayIcon, XMarkIcon } from '@heroicons/react/24/outline';

const DISMISS_KEY = 'pegazo:pwa-install-dismissed';

// Banner discreto para instalar Pegazo como app (usa el evento
// beforeinstallprompt de Chrome/Edge/Android). Aparece solo si:
//  - el navegador ofrece la instalación,
//  - la app no está ya instalada (display standalone),
//  - el cliente no lo descartó antes (se recuerda en localStorage).
// En iOS no existe el evento, así que se muestra una ayuda para "Añadir a
// inicio" desde el menú Compartir.
export default function InstallPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [visible, setVisible] = useState(false);
  const [iosHelp, setIosHelp] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISS_KEY) === '1') return;
    } catch {
      /* noop */
    }

    const standalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    if (standalone) return;

    const isIos =
      /iphone|ipad|ipod/i.test(window.navigator.userAgent) &&
      !window.navigator.standalone;

    const onPrompt = (e) => {
      e.preventDefault();
      setDeferred(e);
      setVisible(true);
    };
    const onInstalled = () => setVisible(false);

    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);

    // iOS no dispara beforeinstallprompt: mostramos la ayuda de "Añadir a inicio".
    if (isIos) {
      setIosHelp(true);
      setVisible(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* noop */
    }
  };

  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    try {
      await deferred.userChoice;
    } catch {
      /* noop */
    }
    setDeferred(null);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="flex w-full max-w-md items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
        <Image
          src="/icons/icon-192.png"
          alt="Pegazo"
          width={44}
          height={44}
          className="h-11 w-11 flex-none rounded-xl border border-slate-200 object-contain"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-slate-900">
            Instala Pegazo
          </p>
          <p className="truncate text-xs text-slate-500">
            {iosHelp
              ? 'Toca Compartir y luego “Añadir a inicio”.'
              : 'Acceso directo y más rápido desde tu pantalla de inicio.'}
          </p>
        </div>

        {!iosHelp && (
          <button
            type="button"
            onClick={install}
            className="flex flex-none items-center gap-1.5 rounded-xl bg-orange-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-orange-700 cursor-pointer"
          >
            <ArrowDownTrayIcon className="h-4 w-4" />
            Instalar
          </button>
        )}

        <button
          type="button"
          onClick={dismiss}
          aria-label="Ahora no"
          className="flex-none rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 cursor-pointer"
        >
          <XMarkIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
