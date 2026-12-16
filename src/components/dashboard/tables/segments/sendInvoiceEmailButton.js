'use client';

import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  EnvelopeIcon,
  PaperAirplaneIcon,
  XMarkIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  UserIcon,
} from '@heroicons/react/24/outline';
import TableActionButton from '@/components/ui/TableActionButton';
import Button from '@/components/ui/Button';
import { useToast } from '@/context/toastContext';
import { sendSaleInvoiceEmail } from '@/lib/api/routes/sales';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const formatCOP = (n) =>
  '$' + Math.round(Number(n) || 0).toLocaleString('es-CO');

// Botón de acción (por fila) para enviar la factura de una venta por correo.
// Al abrirse, el campo se precarga con el correo del cliente de la venta (si
// lo tiene) para no tener que digitarlo; igual se puede editar.
export default function SendInvoiceEmailButton({ sale, disabled = false }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [emailTo, setEmailTo] = useState('');
  const [sending, setSending] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const customerName =
    sale?.customer?.name || sale?.ecommerceCustomer?.name || 'Consumidor final';
  const prefillEmail =
    sale?.customer?.email || sale?.ecommerceCustomer?.email || '';

  const trimmed = (emailTo || '').trim();
  const isValid = EMAIL_RE.test(trimmed);
  // Mostrar el aviso de "precargado" solo mientras no se edite el valor.
  const showPrefillHint = prefilled && !!prefillEmail && trimmed === prefillEmail;

  const fileName = useMemo(
    () => `factura-${sale?.code || 'venta'}.pdf`,
    [sale?.code],
  );

  const openDialog = () => {
    setEmailTo(prefillEmail);
    setPrefilled(!!prefillEmail);
    setOpen(true);
  };

  const close = () => {
    if (!sending) setOpen(false);
  };

  const handleSend = async () => {
    const to = (emailTo || '').trim();
    if (!EMAIL_RE.test(to)) {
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

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            onClick={close}
          >
            <motion.div
              className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Enviar factura por correo"
            >
              {/* Encabezado premium: mismo recipe del app (gradiente acento →
                  #111827), con la identidad índigo del botón que lo abre. */}
              <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-indigo-600 to-[#111827] px-5 py-4 text-white">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-white/15 ring-1 ring-inset ring-white/20">
                    <EnvelopeIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold leading-tight">
                      Enviar factura por correo
                    </h2>
                    <p className="truncate text-xs text-white/70">
                      {sale?.code ? `${sale.code} · ` : ''}
                      {customerName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={close}
                  className="flex-none rounded-lg p-1 text-white/80 transition hover:bg-white/10 hover:text-white"
                  aria-label="Cerrar"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              {/* Cuerpo */}
              <div className="p-5">
                {/* Vista previa del adjunto: deja claro QUÉ se enviará. */}
                <div className="mb-4 flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50/80 px-3 py-2.5">
                  <span className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-red-50 text-red-500 ring-1 ring-inset ring-red-100">
                    <DocumentTextIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {fileName}
                    </p>
                    <p className="truncate text-xs text-gray-500">
                      <span className="inline-flex items-center gap-1">
                        <UserIcon className="h-3 w-3 flex-none" />
                        {customerName}
                      </span>
                    </p>
                  </div>
                  {sale?.totalAmount != null && (
                    <span className="flex-none rounded-lg bg-white px-2.5 py-1 text-sm font-bold text-gray-800 ring-1 ring-inset ring-gray-200">
                      {formatCOP(sale.totalAmount)}
                    </span>
                  )}
                </div>

                <label
                  htmlFor="send-invoice-email"
                  className="mb-1.5 block text-xs font-semibold text-gray-500"
                >
                  Correo del destinatario
                </label>
                <div className="relative">
                  <EnvelopeIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
                  <input
                    id="send-invoice-email"
                    type="email"
                    value={emailTo}
                    onChange={(e) => {
                      setEmailTo(e.target.value);
                      setPrefilled(false);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !sending) handleSend();
                    }}
                    placeholder="correo@ejemplo.com"
                    disabled={sending}
                    autoFocus
                    className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm text-gray-800 transition focus:outline-none focus:ring-2 disabled:opacity-60 ${
                      isValid
                        ? 'border-emerald-300 focus:border-emerald-400 focus:ring-emerald-500/30'
                        : 'border-gray-200 focus:border-indigo-400 focus:ring-indigo-500/40'
                    }`}
                  />
                  {isValid && (
                    <CheckCircleIcon className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-emerald-500" />
                  )}
                </div>

                {showPrefillHint ? (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-emerald-600">
                    <CheckCircleIcon className="h-4 w-4 flex-none" />
                    Precargado con el correo del cliente.
                  </p>
                ) : (
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                    <DocumentTextIcon className="h-4 w-4 flex-none" />
                    Se enviará la factura en PDF al correo indicado.
                  </p>
                )}
              </div>

              {/* Acciones */}
              <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-5 py-4">
                <Button variant="secondary" onClick={close} disabled={sending}>
                  Cancelar
                </Button>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={sending || !isValid}
                  className="relative inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-all duration-150 hover:bg-indigo-700 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400/60 focus-visible:ring-offset-1 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50"
                >
                  {sending ? (
                    <ArrowPathIcon className="h-4 w-4 animate-spin" />
                  ) : (
                    <PaperAirplaneIcon className="h-4 w-4" />
                  )}
                  {sending ? 'Enviando…' : 'Enviar'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
