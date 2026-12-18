'use client';

import { useEffect, useRef, useState } from 'react';
import { useToast } from '@/context/toastContext';
import { sendAppointmentWhatsapp } from '@/lib/api/routes/appointments';

function WaIcon({ className = '' }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
    >
      <path d="M12 2C6.48 2 2 6.24 2 11.5c0 1.98.64 3.81 1.73 5.34L2 22l5.34-1.7c1.5.9 3.2 1.4 4.99 1.4 5.52 0 10-4.24 10-9.5S17.52 2 12 2zm0 17.5c-1.58 0-3.1-.43-4.42-1.25l-.32-.2-3.17 1.01.97-3.07-.21-.32C4.28 14.18 3.8 12.86 3.8 11.5 3.8 7.64 7.47 4.5 12 4.5s8.2 3.14 8.2 7S16.53 19.5 12 19.5zm4.7-5.57c-.25-.12-1.47-.72-1.7-.8-.23-.08-.4-.12-.57.12-.17.25-.65.8-.8.97-.15.17-.3.19-.55.06-.25-.12-1.04-.38-1.98-1.22-.73-.64-1.22-1.43-1.37-1.68-.15-.25-.02-.39.11-.51.12-.12.25-.3.37-.45.12-.15.17-.25.25-.42.08-.17.04-.32-.02-.45-.06-.12-.57-1.38-.78-1.88-.2-.48-.4-.42-.57-.43h-.48c-.17 0-.45.06-.68.32-.23.25-.9.88-.9 2.15s.92 2.5 1.05 2.67c.12.17 1.8 2.76 4.36 3.87 2.56 1.11 2.56.74 3.02.7.46-.04 1.47-.6 1.68-1.18.21-.58.21-1.08.15-1.18-.06-.1-.23-.16-.48-.28z" />
    </svg>
  );
}

// Botón manual que EMPUJA por WhatsApp (desde el número central de Pegazo) un
// recordatorio o la confirmación de ESTA cita. A diferencia de "Confirmar" (que
// abre el WhatsApp del propio negocio), aquí lo envía Pegazo igual que las
// confirmaciones de pedido. Solo aparece si el cliente tiene teléfono.
export default function PushWhatsappMenu({ appt }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  if (!appt?.customer?.phone) return null;

  const send = async (kind) => {
    setOpen(false);
    setBusy(true);
    try {
      const res = await sendAppointmentWhatsapp(appt.id, kind);
      toast.show({
        type: 'success',
        message:
          res?.message ||
          (kind === 'confirm'
            ? 'Confirmación enviada por WhatsApp.'
            : 'Recordatorio enviado por WhatsApp.'),
      });
    } catch (e) {
      toast.show({
        type: 'error',
        message: e?.message || 'No se pudo enviar el mensaje.',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        disabled={busy}
        title="Enviar por WhatsApp (desde Pegazo)"
        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition hover:bg-emerald-100 disabled:opacity-60"
      >
        <WaIcon className="h-4 w-4" />
        {busy ? 'Enviando…' : 'Avisar'}
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3">
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div className="absolute right-0 z-20 mt-1 w-52 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-lg">
          <button
            type="button"
            onClick={() => send('reminder')}
            className="block w-full px-3 py-2 text-left text-xs font-medium text-gray-700 hover:bg-gray-50"
          >
            Enviar recordatorio
            <span className="block text-[10px] font-normal text-gray-400">
              Datos de la cita (24 h antes)
            </span>
          </button>
          <button
            type="button"
            onClick={() => send('confirm')}
            className="block w-full px-3 py-2 text-left text-xs font-medium text-gray-700 hover:bg-gray-50"
          >
            Enviar confirmación
            <span className="block text-[10px] font-normal text-gray-400">
              Con enlace para confirmar (1 h antes)
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
