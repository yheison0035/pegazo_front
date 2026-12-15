'use client';

import { useState } from 'react';
import {
  EnvelopeIcon,
  PaperAirplaneIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import TableActionButton from '@/components/ui/TableActionButton';
import { useToast } from '@/context/toastContext';
import { sendSaleInvoiceEmail } from '@/lib/api/routes/sales';

// Botón de acción (por fila) para enviar la factura de una venta por correo.
// Al abrirse, el campo se precarga con el correo del cliente de la venta (si
// lo tiene) para no tener que digitarlo; igual se puede editar.
export default function SendInvoiceEmailButton({ sale, disabled = false }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [emailTo, setEmailTo] = useState('');
  const [sending, setSending] = useState(false);

  const openDialog = () => {
    setEmailTo(sale?.customer?.email || sale?.ecommerceCustomer?.email || '');
    setOpen(true);
  };

  const close = () => {
    if (!sending) setOpen(false);
  };

  const handleSend = async () => {
    const to = (emailTo || '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) {
      toast.show({
        type: 'error',
        message: 'Ingresa un correo electrónico válido.',
      });
      return;
    }
    setSending(true);
    try {
      await sendSaleInvoiceEmail(sale.id, to);
      toast.show({ type: 'success', message: `Factura enviada a ${to}.` });
      setOpen(false);
    } catch (err) {
      toast.show({
        type: 'error',
        message: err?.message || 'No se pudo enviar la factura.',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <TableActionButton
        icon={EnvelopeIcon}
        label="Enviar factura por correo"
        variant="email"
        disabled={disabled}
        onClick={openDialog}
      />

      {open && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/40 p-4"
          onClick={close}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <EnvelopeIcon className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-800">
                    Enviar factura por correo
                  </p>
                  <p className="text-xs text-gray-500">
                    Venta {sale?.code ? `#${sale.code}` : ''}
                  </p>
                </div>
              </div>
              <button
                onClick={close}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="Cerrar"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <label className="block">
              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-gray-500">
                Enviar factura en PDF a
              </span>
              <input
                type="email"
                value={emailTo}
                onChange={(e) => setEmailTo(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !sending) handleSend();
                }}
                placeholder="correo@ejemplo.com"
                disabled={sending}
                autoFocus
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400 disabled:opacity-60"
              />
            </label>

            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={close}
                disabled={sending}
                className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-60"
              >
                Cancelar
              </button>
              <button
                onClick={handleSend}
                disabled={sending}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <PaperAirplaneIcon className="h-4 w-4" />
                {sending ? 'Enviando…' : 'Enviar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
