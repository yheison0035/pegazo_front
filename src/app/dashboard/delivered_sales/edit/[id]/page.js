'use client';

import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'next/navigation';
import AlertModal from '@/components/dashboard/modals/alertModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import useDeliveredSales from '@/lib/api/hooks/useDeliveredSales';
import PosSale from '@/components/pos/PosSale';

// ISO -> datetime-local (YYYY-MM-DDTHH:mm) en hora local.
function toDatetimeLocal(iso) {
  if (!iso) return undefined;
  const d = new Date(iso);
  const local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 16);
}

// ISO -> fecha YYYY-MM-DD (para los inputs type="date" del crédito). Las fechas
// de crédito se guardan a medianoche UTC, así que se leen en UTC sin desfase.
function toDateOnly(iso) {
  if (!iso) return '';
  try {
    return new Date(iso).toISOString().slice(0, 10);
  } catch {
    return '';
  }
}
// Número de un Decimal (string|number) para los inputs, sin ".00" sobrante.
function numOrEmpty(v) {
  if (v === null || v === undefined || v === '') return '';
  const n = Number(v);
  return Number.isFinite(n) ? String(n) : '';
}

export default function EditDeliveredSales() {
  const { id } = useParams();
  const { getDeliveredSaleById, updateDeliveredSale } = useDeliveredSales();
  const [initial, setInitial] = useState(null);
  const [alert, setAlert] = useState({ type: '', message: '', url: '' });

  const fetchSale = useCallback(async () => {
    if (!id) return;
    try {
      const { data } = await getDeliveredSaleById(Number(id));

      const cart = (data.items || []).map((it) => {
        const isService =
          it.type === 'service' || (it.serviceId && !it.inventoryVariantId);
        const refId = isService ? it.serviceId : it.inventoryVariantId;
        return {
          key: isService ? `s${refId}` : `p${refId}`,
          type: isService ? 'service' : 'product',
          refId,
          name: it.name,
          color: it.color,
          size: it.size,
          stock: it.stock,
          // Cantidad que ya tenía la venta: al editar, el stock disponible es
          // el actual + esta cantidad (porque ya está descontada). Sin esto los
          // botones +/− topan mal y dañan la cantidad.
          originalQuantity: it.quantity,
          trackStock: it.trackStock,
          price: it.price,
          quantity: it.quantity,
          discount: it.discount || 0,
        };
      });

      const customer =
        data.customer && data.customer.document !== '222222222222'
          ? {
              id: data.customer.id,
              name: data.customer.name,
              phone: data.customer.phone,
            }
          : null;

      setInitial({
        cart,
        customer,
        paymentMethod: data.paymentMethod,
        // Plan separe vs. venta normal (contado/crédito lo marca el método).
        saleType: data.paymentStatus === 'PLAN_SEPARE' ? 'layaway' : 'contado',
        // Vencimiento del fiado (fiado simple, sin cuotas).
        dueDate: toDateOnly(data.dueDate),
        // Plan de crédito por cuotas, para que al editar cargue completo.
        creditCount:
          data.creditInstallmentsCount != null
            ? String(data.creditInstallmentsCount)
            : '',
        creditFrequency: data.creditFrequency || 'MENSUAL',
        creditInterest: numOrEmpty(data.creditInterestPercent),
        creditDown:
          data.creditDownPayment != null ? Number(data.creditDownPayment) : '',
        creditStart: toDateOnly(data.creditStartDate),
        notes: data.notes || '',
        saleDate: toDatetimeLocal(data.saleDate),
        sellerId: data.userId,
        localId: data.localId,
      });
    } catch (err) {
      setAlert({
        type: 'warning',
        message: err.message || 'No tienes permisos',
        url: '/dashboard/delivered_sales',
      });
    }
  }, [getDeliveredSaleById, id]);

  useEffect(() => {
    fetchSale();
  }, [fetchSale]);

  if (!initial) {
    return (
      <div className="relative min-h-[60vh]">
        <LoadingOverlay show text="Cargando venta..." />
        <AlertModal
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({ type: '', message: '', url: '' })}
          url={alert.url}
        />
      </div>
    );
  }

  return (
    <PosSale
      mode="edit"
      title="Editar Venta"
      initial={initial}
      onSubmit={(payload) => updateDeliveredSale(id, payload)}
      successMessage="Venta actualizada correctamente."
      successUrl="/dashboard/delivered_sales"
    />
  );
}
