'use client';

import { useState, useEffect, useCallback } from 'react';
import useLiveRefresh from "@/hooks/useLiveRefresh";
import { useAuth } from '@/context/authContext';
import useExpenses from '@/lib/api/hooks/useExpenses';
import Table from '@/components/dashboard/tables/table';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import Header from '@/components/dashboard/customers/header';
import AlertModal from '@/components/dashboard/modals/alertModal';
import ViewModal from '../../viewModal';
import ConfirmDeleteModal from '@/components/dashboard/tables/segments/confirmDeleteModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { useLocalScope } from '@/context/localScopeContext';
import useColumnFilters from '@/components/dashboard/tables/hooks/useColumnFilters';
import { useDebounce } from '@/components/dashboard/tables/hooks/useDebounce';
import {
  getHeaderTableExpenses,
  viewModalConfig,
} from '@/lib/api/utils/expenses.config';
import usePermissions from '@/hooks/usePermissions';
import FixedExpensesPanel from '@/components/dashboard/expenses/FixedExpensesPanel';
import CashOutModal from '@/components/dashboard/expenses/CashOutModal';
import {
  ArrowsRightLeftIcon,
  ArrowPathIcon,
  BanknotesIcon,
} from '@heroicons/react/24/outline';

export default function Expenses() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const { getExpenses, createExpenses, deleteExpenses, loading } = useExpenses();
  const [cashOutOpen, setCashOutOpen] = useState(false);

  const [expenses, setExpenses] = useState([]);
  const [meta, setMeta] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [selectedExpense, setSelectedExpense] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [alert, setAlert] = useState({});

  const { filters, handleFilterChange } = useColumnFilters({
    concept: '',
    type: '',
    amount: '',
    paymentMethod: '',
    paidTo: '',
    localId: '',
    providerId: '',
    expenseDate: '',
    status: '',
  });

  const debouncedFilters = useDebounce(filters, 400);

  // Sede elegida por el dueño (vacío = todas). Un empleado no ve el selector.
  // Sede activa del selector global (reemplaza el desplegable por módulo).
  const { activeLocal: viewLocal, locals } = useLocalScope();

  const fetchExpenses = useCallback(async () => {
    const res = await getExpenses({
      page,
      limit,
      ...debouncedFilters,
      ...(viewLocal ? { localId: viewLocal } : {}),
    });

    setExpenses(res.data);
    setMeta(res.meta);
  }, [getExpenses, page, limit, debouncedFilters, viewLocal]);

  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  // Atajo "Salida de efectivo": crea un gasto en EFECTIVO (solo valor +
  // descripción) en la sede elegida. Al ser efectivo descuenta de la caja de esa
  // sede y queda en la lista de Gastos. Conserva el formulario completo de Gastos.
  const handleCashOut = useCallback(
    async ({ localId, amount, concept }) => {
      await createExpenses({
        concept,
        amount,
        paymentMethod: 'EFECTIVO',
        type: 'OTROS',
        localId,
        expenseDate: new Date().toISOString(),
        notes: 'Salida de efectivo',
      });
      await fetchExpenses();
      setAlert({ type: 'success', message: 'Salida de efectivo registrada.' });
    },
    [createExpenses, fetchExpenses],
  );

  // Datos en vivo: refresca al volver a la pestana/foco y cada 20s.
  useLiveRefresh(fetchExpenses);

  const handleDeleteClick = (id, name) => {
    setDeleteTarget({ id, name, type: 'este gasto' });
    setShowDeleteModal(true);
  };

  // Si el backend rechaza el borrado (p. ej. registro con ventas asociadas),
  // se cierra la confirmación y se avisa el motivo; antes la promesa quedaba
  // sin capturar y el usuario no veía nada.
  const confirmDelete = async () => {
    try {
      await deleteExpenses(deleteTarget.id);
      setShowDeleteModal(false);
      setDeleteTarget(null);
      fetchExpenses();
    } catch (err) {
      setShowDeleteModal(false);
      setDeleteTarget(null);
      setAlert({ type: 'error', message: err?.message || 'No se pudo eliminar.' });
    }
  };

  const { can } = usePermissions();

  // Pestañas: movimientos (lista de gastos) y gastos fijos (recurrentes).
  const [tab, setTab] = useState('movimientos');

  return (
    <div className="w-full p-2 sm:p-4">
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-3">
        <h1 className="text-2xl font-semibold">
          {tab === 'fijos' ? 'Gastos fijos' : 'Listado de Gastos'}
        </h1>
        {tab === 'movimientos' && (
          <div className="flex items-center gap-2">
            {can('expenses', 'create') && (
              <>
                <button
                  type="button"
                  onClick={() => setCashOutOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-orange-200 bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-700 transition hover:bg-orange-100"
                >
                  <BanknotesIcon className="h-4 w-4" />
                  Salida de efectivo
                </button>
                <Header type="Gastos" typeUrl="expenses" />
              </>
            )}
          </div>
        )}
      </div>

      {/* Pestañas */}
      <div className="mb-5 inline-flex rounded-xl border border-gray-200 bg-gray-50 p-1">
        <button
          type="button"
          onClick={() => setTab('movimientos')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === 'movimientos'
              ? 'bg-white text-gray-800 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <ArrowsRightLeftIcon className="h-4 w-4" />
          Movimientos
        </button>
        <button
          type="button"
          onClick={() => setTab('fijos')}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition ${
            tab === 'fijos'
              ? 'bg-white text-gray-800 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          <ArrowPathIcon className="h-4 w-4" />
          Gastos fijos
        </button>
      </div>

      {tab === 'fijos' && <FixedExpensesPanel />}

      <div
        className="bg-white rounded-lg shadow relative"
        hidden={tab !== 'movimientos'}
      >
        <LoadingOverlay show={loading} text="Cargando gastos..." />

        <Table
          header={getHeaderTableExpenses()}
          info={expenses}
          view="expenses"
          rol={usuario?.role}
          meta={meta}
          limit={limit}
          setPage={setPage}
          setLimit={setLimit}
          loading={loading}
          filters={filters}
          handleFilterChange={handleFilterChange}
          setSelected={setSelectedExpense}
          handleDeleteClick={handleDeleteClick}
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

      {selectedExpense && (
        <ViewModal
          data={selectedExpense}
          type="expenses"
          onClose={() => setSelectedExpense(null)}
          viewModalConfig={viewModalConfig}
        />
      )}

      {showDeleteModal && (
        <ConfirmDeleteModal
          show
          setShow={setShowDeleteModal}
          type={deleteTarget?.type}
          name={deleteTarget?.name}
          onConfirm={confirmDelete}
          loading={loading}
        />
      )}

      <CashOutModal
        open={cashOutOpen}
        onClose={() => setCashOutOpen(false)}
        onSubmit={handleCashOut}
        locals={locals}
        defaultLocalId={viewLocal}
      />

      <AlertModal
        type={alert.type}
        message={alert.message}
        onClose={() => setAlert({})}
      />
    </div>
  );
}
