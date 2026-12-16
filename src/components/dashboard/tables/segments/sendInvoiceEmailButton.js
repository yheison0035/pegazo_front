'use client';

import { EnvelopeIcon } from '@heroicons/react/24/outline';
import TableActionButton from '@/components/ui/TableActionButton';

// Botón de acción (por fila) para enviar la factura de una venta por correo.
// NO monta el modal: solo dispara `onSend(sale)` para que la página abra el
// modal ÚNICO compartido (SendInvoiceEmailModal). Así no se monta un modal por
// fila.
export default function SendInvoiceEmailButton({ sale, disabled = false, onSend }) {
  return (
    <TableActionButton
      icon={EnvelopeIcon}
      label="Enviar factura por correo"
      variant="email"
      disabled={disabled}
      onClick={() => onSend?.(sale)}
    />
  );
}
