'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import useLiveRefresh from "@/hooks/useLiveRefresh";
import {
  beginBackgroundRefresh,
  endBackgroundRefresh,
} from '@/lib/liveRefresh';
import { getSaleById } from '@/lib/api/routes/sales';
import Table from '@/components/dashboard/tables/table';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { useLocalScope } from '@/context/localScopeContext';
import Button from '@/components/ui/Button';
import { useAuth } from '@/context/authContext';
import {
  Squares2X2Icon,
  CalendarDaysIcon,
  CalendarIcon,
  ChartBarIcon,
  UserPlusIcon,
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';
import ReactivateCustomersModal from '@/components/appointments/ReactivateCustomersModal';
import { isServicesBusiness } from '@/lib/appointmentsAccess';
import { downloadCsv } from '@/utils/exportCsv';
import { formatCOP, formatDateSafe } from '@/lib/api/utils/utils';
import useDeliveredSales from '@/lib/api/hooks/useDeliveredSales';
import { getHeaderTableDeliveredSales } from '@/lib/api/utils/deliveredSales.config';
import ConfirmDeleteModal from '@/components/dashboard/tables/segments/confirmDeleteModal';
import AlertModal from '@/components/dashboard/modals/alertModal';
import SaleDetailModal from '@/components/dashboard/sales/SaleDetailModal';
import SendInvoiceEmailModal from '@/components/dashboard/tables/segments/SendInvoiceEmailModal';
import { printSaleInvoice } from '@/utils/printInvoice';
import DailySalesReportModal from '@/components/dashboard/modals/dailySalesReportModal';
import SalesRangeReModal from '@/components/dashboard/modals/salesRangeReModal';
import useColumnFilters from '@/components/dashboard/tables/hooks/useColumnFilters';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';
import SalesRangeGeneralModal from '@/components/dashboard/modals/salesRangeGeneralModal';
import ServicePerformanceModal from '@/components/dashboard/modals/servicePerformanceModal';
import OptionsMenu from '@/components/ui/OptionsMenu';

export default function Delivered_Sales() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const { getDeliveredSales, deleteDeliveredSale, loading } =
    useDeliveredSales();
  const searchParams = useSearchParams();
  const router = useRouter();
  const isServices = isServicesBusiness(usuario);

  const [sales, setSales] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedSale, setSelectedSale] = useState(null);
  // Venta seleccionada para enviar su factura por correo (modal ÚNICO).
  const [invoiceEmailSale, setInvoiceEmailSale] = useState(null);

  // Deep-link desde el buscador global (⌘K): /dashboard/delivered_sales?open=<id>
  // abre el detalle de la factura y limpia el parámetro.
  useEffect(() => {
    const openId = searchParams.get('open');
    if (!openId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await getSaleById(Number(openId));
        const sale = res?.data || res;
        if (!cancelled && sale) setSelectedSale(sale);
      } catch {
        /* si no existe, no pasa nada */
      } finally {
        router.replace('/dashboard/delivered_sales');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [searchParams, router]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showDailyReport, setShowDailyReport] = useState(false);
  const [showRangeReport, setShowRangeReport] = useState(false);
  const [showGeneralReport, setShowGeneralReport] = useState(false);
  const [showServiceReport, setShowServiceReport] = useState(false);
  const [showReactivate, setShowReactivate] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [alert, setAlert] = useState({});

  const electronicEnabled = !!usuario?.company?.einvoicingReleased;

  const { filters, handleFilterChange, setFilters } = useColumnFilters({
    code: '',
    customer: '',
    totalAmount: '',
    paymentMethod: '',
    localId: '',
    userId: '',
    paymentStatus: '',
    saleDate: '',
    invoiceType: '',
  });

  // Sede activa del selector global (reemplaza el desplegable por módulo).
  const { activeLocal: viewLocal } = useLocalScope();

  // Si llega ?date=YYYY-MM-DD (p. ej. desde el widget "Hoy" del inicio),
  // prefiltrar el listado por esa fecha.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const qsDate = sp.get('date');
    if (qsDate && /^\d{4}-\d{2}-\d{2}$/.test(qsDate)) {
      setFilters((prev) => ({ ...prev, saleDate: qsDate }));
    }
    // solo al montar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const debouncedFilters = useDebounce(filters, 400);

  // Solo la PRIMERA carga muestra el overlay a pantalla completa. Los refetch por
  // filtro/búsqueda/paginación se marcan como refresco en segundo plano: la tabla
  // se actualiza sola, sin el parpadeo del loader (antes: "cargue horrible").
  const initialLoad = useRef(true);

  const fetchSales = useCallback(async () => {
    const background = !initialLoad.current;
    if (background) beginBackgroundRefresh();
    try {
      const res = await getDeliveredSales({
        page,
        limit,
        ...debouncedFilters,
        ...(viewLocal ? { localId: viewLocal } : {}),
      });

      setSales(res.data);
      setMeta(res.meta);
    } finally {
      initialLoad.current = false;
      if (background) setTimeout(endBackgroundRefresh, 300);
    }
  }, [getDeliveredSales, page, limit, debouncedFilters, viewLocal]);

  useEffect(() => {
    fetchSales();
  }, [fetchSales]);

  // Datos en vivo: refresca al volver a la pestana/foco y cada 20s.
  useLiveRefresh(fetchSales);

  const handleDeleteClick = (id, name) => {
    setDeleteTarget({ id, name, type: 'esta venta' });
    setShowDeleteModal(true);
  };

  // Si el backend rechaza el borrado (p. ej. registro con ventas asociadas),
  // se cierra la confirmación y se avisa el motivo; antes la promesa quedaba
  // sin capturar y el usuario no veía nada.
  const confirmDelete = async () => {
    try {
      await deleteDeliveredSale(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      fetchSales();
    } catch (err) {
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setAlert({ type: 'error', message: err?.message || 'No se pudo eliminar.' });
    }
  };

  const [exporting, setExporting] = useState(false);
  const exportCsv = async () => {
    setExporting(true);
    try {
      const res = await getDeliveredSales({
        page: 1,
        limit: 5000,
        ...debouncedFilters,
        ...(viewLocal ? { localId: viewLocal } : {}),
      });
      const rows = (res.data || []).map((s) => ({
        Fecha: formatDateSafe(s.saleDate),
        Codigo: s.code,
        ...(electronicEnabled && {
          Tipo: s.invoiceType === 'ELECTRONICA' ? 'Electrónica' : 'Normal',
          'N° electrónica': s.eInvoiceNumber || '',
          'Estado DIAN': s.eInvoiceStatus || '',
        }),
        Cliente: s.customer?.name || 'Consumidor final',
        Total: s.totalAmount,
        Metodo: s.paymentMethod,
        Estado: s.paymentStatus,
        Local: s.local?.name || '',
        Vendedor: s.user?.name || '',
      }));
      downloadCsv(
        `ventas_${new Date().toISOString().slice(0, 10)}.csv`,
        rows
      );
    } finally {
      setExporting(false);
    }
  };

  const setPrinterInvoice = (sale) => {
    printSaleInvoice(sale, usuario);
  };

  return (
    <div className="w-full p-2 sm:p-4">
      <div className="flex flex-col md:flex-row justify-between mb-6 gap-4">
        <h1 className="text-2xl font-semibold">Listado de Ventas Realizadas</h1>

        {/* Acciones (reportes, reactivar, exportar) recogidas en "⋯ Opciones"
            para que el header no se amontone, sobre todo en móvil. */}
        <div className="flex items-center">
          <OptionsMenu
            items={[
              isServices && {
                label: 'Ventas y Servicios',
                icon: Squares2X2Icon,
                onClick: () => setShowServiceReport(true),
              },
              !isServices && {
                label: 'Venta por Día',
                icon: CalendarDaysIcon,
                onClick: () => setShowDailyReport(true),
              },
              !isServices && {
                label: 'Venta por Semana',
                icon: CalendarIcon,
                onClick: () => setShowRangeReport(true),
              },
              !isServices && {
                label: 'Ventas Generales',
                icon: ChartBarIcon,
                onClick: () => setShowGeneralReport(true),
              },
              {
                label: 'Reactivar clientes',
                icon: UserPlusIcon,
                onClick: () => setShowReactivate(true),
              },
              ['SUPER_ADMIN', 'ADMIN'].includes(usuario?.role) && {
                label: exporting ? 'Exportando…' : 'Exportar CSV',
                icon: ArrowDownTrayIcon,
                onClick: exportCsv,
                disabled: exporting,
              },
            ]}
          />
        </div>
      </div>

      <div className="bg-white rounded-lg shadow relative">
        <LoadingOverlay show={loading} text="Cargando ventas o servicios..." />

        <Table
          header={getHeaderTableDeliveredSales({ electronic: electronicEnabled })}
          info={sales}
          view="delivered_sales"
          rol={usuario?.role}
          meta={meta}
          limit={limit}
          setPage={setPage}
          setLimit={setLimit}
          loading={loading}
          filters={filters}
          handleFilterChange={handleFilterChange}
          setSelected={setSelectedSale}
          handleDeleteClick={handleDeleteClick}
          setPrinterInvoice={setPrinterInvoice}
          onSendInvoice={setInvoiceEmailSale}
        />

        {meta && (
          <Pagination
            hideOnMobile
            page={meta.page}
            totalPages={meta.totalPages}
            limit={limit}
            setPage={setPage}
            setLimit={setLimit}
          />
        )}
      </div>

      {selectedSale && (
        <SaleDetailModal
          sale={selectedSale}
          usuario={usuario}
          onClose={() => setSelectedSale(null)}
          onPrint={(s) => printSaleInvoice(s, usuario)}
        />
      )}

      {/* Modal ÚNICO de enviar factura por correo (compartido por toda la tabla). */}
      <SendInvoiceEmailModal
        sale={invoiceEmailSale}
        onClose={() => setInvoiceEmailSale(null)}
      />

      {showDeleteModal && (
        <ConfirmDeleteModal
          show={showDeleteModal}
          setShow={setShowDeleteModal}
          type={deleteTarget?.type}
          name={deleteTarget?.name}
          onConfirm={confirmDelete}
          loading={loading}
        />
      )}

      {showServiceReport && (
        <ServicePerformanceModal onClose={() => setShowServiceReport(false)} />
      )}

      {showDailyReport && (
        <DailySalesReportModal onClose={() => setShowDailyReport(false)} />
      )}

      {showRangeReport && (
        <SalesRangeReModal onClose={() => setShowRangeReport(false)} />
      )}

      {showGeneralReport && (
        <SalesRangeGeneralModal onClose={() => setShowGeneralReport(false)} />
      )}

      {showReactivate && (
        <ReactivateCustomersModal onClose={() => setShowReactivate(false)} />
      )}

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}
