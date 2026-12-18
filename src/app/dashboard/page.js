'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import Link from 'next/link';
import {
  CheckCircleIcon,
  ArrowRightIcon,
  PlusIcon,
  CalendarDaysIcon,
  CubeIcon,
  UsersIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '@/context/authContext';
import { useLocalScope } from '@/context/localScopeContext';
import usePermissions from '@/hooks/usePermissions';
import useTerms from '@/hooks/useTerms';
import Button from '@/components/ui/Button';
import { getHomeSummary, getMyPerformance } from '@/lib/api/routes/statistics';
import {
  getEmployeeChargesSummary,
  getEmployeeCharges,
} from '@/lib/api/routes/employeeCharges';
import { getLowStock } from '@/lib/api/routes/inventory';
import { getReceivables } from '@/lib/api/routes/sales';
import { getLoansSummary } from '@/lib/api/routes/loans';
import { getAppointmentsAgenda } from '@/lib/api/routes/appointments';
import { getMyRestDays } from '@/lib/api/routes/restDays';
import { getBankDeposits } from '@/lib/api/routes/bank';
import { isServicesBusiness, effectiveModules } from '@/lib/appointmentsAccess';
import ReactivateCustomersModal from '@/components/appointments/ReactivateCustomersModal';
import LowStockModal from '@/components/dashboard/inventory/LowStockModal';
import MyWeeklyHistoryModal from '@/components/dashboard/home/MyWeeklyHistoryModal';
import MyDetailModal from '@/components/dashboard/home/MyDetailModal';
import TodayAppointmentsModal from '@/components/dashboard/home/TodayAppointmentsModal';
import WidgetBoard from '@/components/dashboard/home/WidgetBoard';
import WelcomeWizard from '@/components/dashboard/home/WelcomeWizard';

// Roles que solo ven SU información (empleado de servicio, no dueño/caja).
const SELF_ONLY_ROLES = ['BARBERO', 'PROFESIONAL'];

function firstName(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)[0] || '';
}

export default function DashboardHome() {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const t = useTerms();
  const { can } = usePermissions();
  // Sede activa del selector global: el Inicio muestra solo esa sede.
  const { activeLocal } = useLocalScope();
  // La barra del buscador global solo se muestra en el Inicio (el atajo ⌘K y el
  // escáner de código de barras siguen disponibles en todo el CRM).
  const canQuickSearch = can('inventory', 'view') || can('customers', 'view');
  const isServices = isServicesBusiness(usuario);
  // Módulos efectivos del negocio: el Inicio muestra solo los widgets que
  // correspondan a lo que el negocio realmente maneja.
  const modules = useMemo(() => effectiveModules(usuario), [usuario]);
  const hasInventory = modules.includes('inventory');
  const hasCartera = modules.includes('cartera');
  // Préstamos (tipo FINANCIERA): resumen de cartera en el Inicio.
  const hasPrestamos = modules.includes('prestamos');
  const isCollector = usuario?.role === 'COBRADOR';
  // Negocio de créditos sin POS: los widgets de ventas no aplican.
  const isLender = hasPrestamos && !modules.includes('sales');
  // Datos financieros (utilidad, IVA) solo para dueño/administrador.
  const isAdmin = ['SUPER_ADMIN', 'ADMIN'].includes(usuario?.role);
  // El barbero/profesional solo ve SU información (nada del negocio).
  const isBarber = SELF_ONLY_ROLES.includes(usuario?.role);
  // Consignaciones: NUNCA para el barbero (es del negocio).
  const showBank =
    !isBarber && !!usuario?.company?.bankNotifyEnabled && !!usuario?.role;

  const [home, setHome] = useState(null);
  const [myPerf, setMyPerf] = useState(null);
  const [todayAppts, setTodayAppts] = useState(null);
  // Agenda del usuario: hoy / mañana / semana (del día actual en adelante).
  const [myAgenda, setMyAgenda] = useState(null);
  const [lowStock, setLowStock] = useState([]);
  const [receivable, setReceivable] = useState(0);
  const [loans, setLoans] = useState(null);
  const [bankDeposits, setBankDeposits] = useState([]);
  const [showReactivate, setShowReactivate] = useState(false);
  const [showLowStock, setShowLowStock] = useState(false);
  const [showWeekly, setShowWeekly] = useState(false);
  const [detailPeriod, setDetailPeriod] = useState(null); // 'today'|'week'|'month'
  const [showTodayAppts, setShowTodayAppts] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  // Lo que el empleado (cualquier rol no-dueño) debe actualmente al negocio.
  const [myCharges, setMyCharges] = useState(null);
  // Para el dueño: total de cargos/deudas de sus empleados.
  const [ownerCharges, setOwnerCharges] = useState(null);
  // Barbero: sus propios descansos programados (para el widget del inicio).
  const [myRest, setMyRest] = useState(null);

  const refreshHome = useCallback(() => {
    if (!usuario) return;

    // Cualquier empleado (no dueño/admin) ve sus cargos (con estado) y su saldo.
    if (!isAdmin) {
      Promise.all([getEmployeeChargesSummary(), getEmployeeCharges()])
        .then(([s, l]) =>
          setMyCharges({
            pending: s?.data?.pending || 0,
            paid: s?.data?.paid || 0,
            discounted: s?.data?.discounted || 0,
            list: l?.data || [],
          }),
        )
        .catch(() => setMyCharges(null));
    } else {
      // El dueño/admin ve el total de cargos pendientes de sus empleados.
      Promise.all([
        getEmployeeChargesSummary(),
        getEmployeeCharges({ status: 'PENDIENTE' }),
      ])
        .then(([s, l]) =>
          setOwnerCharges({
            pending: s?.data?.pending || 0,
            list: l?.data || [],
          }),
        )
        .catch(() => setOwnerCharges(null));
    }

    // Barbero: SOLO su rendimiento + sus citas de hoy. Nada del negocio.
    if (isBarber) {
      getMyPerformance()
        .then((r) => setMyPerf(r?.data || null))
        .catch(() => setMyPerf(null));
      getMyRestDays()
        .then((r) => setMyRest(r?.data || null))
        .catch(() => setMyRest(null));
      getHomeSummary(activeLocal)
        .then((r) => setHome(r?.data || null))
        .catch(() => setHome(null));
      getAppointmentsAgenda(activeLocal)
        .then((r) => {
          setTodayAppts(r?.data?.today || []);
          setMyAgenda(r?.data || { today: [], tomorrow: [], week: [] });
        })
        .catch(() => {
          setTodayAppts([]);
          setMyAgenda({ today: [], tomorrow: [], week: [] });
        });
      return;
    }

    // El cobrador (préstamos) no consulta el resumen de ventas del negocio.
    if (!isCollector) {
      getHomeSummary(activeLocal)
        .then((r) => setHome(r?.data || null))
        .catch(() => setHome(null));
    }
    if (hasInventory) {
      getLowStock(activeLocal)
        .then((r) => setLowStock(r?.data || []))
        .catch(() => setLowStock([]));
    }
    if (hasPrestamos) {
      getLoansSummary(activeLocal ? { localId: activeLocal } : {})
        .then((r) => setLoans(r?.data && !Array.isArray(r.data) ? r.data : null))
        .catch(() => setLoans(null));
    }
    if (hasCartera) {
      getReceivables({ localId: activeLocal })
        .then((r) => setReceivable(r?.data?.totalSaldo || 0))
        .catch(() => setReceivable(0));
    }
    if (isServices) {
      getAppointmentsAgenda(activeLocal)
        .then((r) => {
          setTodayAppts(r?.data?.today || []);
          setMyAgenda(r?.data || { today: [], tomorrow: [], week: [] });
        })
        .catch(() => {
          setTodayAppts([]);
          setMyAgenda({ today: [], tomorrow: [], week: [] });
        });
    }
    if (showBank) {
      getBankDeposits({ limit: 6, localId: activeLocal })
        .then((r) => setBankDeposits(r?.data || []))
        .catch(() => {});
    }
  }, [
    usuario,
    isAdmin,
    isServices,
    showBank,
    isBarber,
    hasInventory,
    hasCartera,
    hasPrestamos,
    isCollector,
    activeLocal,
  ]);

  useEffect(() => {
    refreshHome();
  }, [refreshHome]);

  // Datos del Inicio en vivo: al volver a la pestaña/foco y cada 20s.
  useLiveRefresh(refreshHome);

  // Consignaciones: sondeo más frecuente (10s) para el aviso de plata que entra.
  useEffect(() => {
    if (!showBank) return;
    const bt = setInterval(() => {
      getBankDeposits({ limit: 6, localId: activeLocal })
        .then((r) => setBankDeposits(r?.data || []))
        .catch(() => {});
    }, 10000);
    return () => clearInterval(bt);
  }, [showBank, activeLocal]);

  // ---- Checklist de primeros pasos ----
  const setup = home?.setup;
  const catalogStep = isServices
    ? {
        done: (setup?.services ?? 0) > 0,
        label: `Agrega tu primer ${t.service.toLowerCase()}`,
        href: '/dashboard/services/new',
      }
    : {
        done: (setup?.products ?? 0) > 0,
        label: `Agrega tu primer ${t.product.toLowerCase()}`,
        href: '/dashboard/inventory/new',
      };
  const steps = setup
    ? [
        {
          done: setup.locals > 0,
          label: 'Crea tu punto de venta',
          href: '/dashboard/locals/new',
        },
        catalogStep,
        {
          done: setup.sales > 0,
          label: `Registra tu primera ${t.sale.toLowerCase()}`,
          href: '/dashboard/sales',
        },
      ]
    : [];
  const setupIncomplete = steps.some((s) => !s.done);

  // Asistente de bienvenida: se muestra una sola vez por empresa, al primer
  // ingreso de un negocio nuevo (dueño/admin con la configuración incompleta).
  const companyId = usuario?.company?.id;
  useEffect(() => {
    if (isBarber || !setup || !companyId || !setupIncomplete) return;
    let done = false;
    try {
      done = localStorage.getItem(`pegazo:welcome-done:${companyId}`) === '1';
    } catch {
      /* ignora */
    }
    if (!done) setShowWelcome(true);
  }, [isBarber, setup, companyId, setupIncomplete]);

  const closeWelcome = () => {
    try {
      if (companyId)
        localStorage.setItem(`pegazo:welcome-done:${companyId}`, '1');
    } catch {
      /* ignora */
    }
    setShowWelcome(false);
  };

  // Datos y acciones que consumen los widgets.
  const teamBirthdays = isBarber
    ? myPerf?.teamBirthdays
    : home?.teamBirthdays;
  const data = useMemo(
    () => ({
      home,
      myPerf,
      teamBirthdays,
      todayAppts,
      myAgenda,
      lowStock,
      receivable,
      loans,
      hasPrestamos,
      isCollector,
      isLender,
      bankDeposits,
      isServices,
      modules,
      hasInventory,
      hasCartera,
      isAdmin,
      isBarber,
      showBank,
      myCharges,
      ownerCharges,
      myRest,
      t,
      usuario,
      activeLocal,
    }),
    [
      home,
      myPerf,
      teamBirthdays,
      todayAppts,
      myAgenda,
      lowStock,
      receivable,
      loans,
      hasPrestamos,
      isCollector,
      isLender,
      bankDeposits,
      isServices,
      modules,
      hasInventory,
      hasCartera,
      isAdmin,
      isBarber,
      showBank,
      myRest,
      myCharges,
      ownerCharges,
      t,
      usuario,
      activeLocal,
    ],
  );
  const actions = useMemo(
    () => ({
      openReactivate: () => setShowReactivate(true),
      openLowStock: () => setShowLowStock(true),
      openWeeklyHistory: () => setShowWeekly(true),
      openDetail: (period) => setDetailPeriod(period || 'today'),
      openTodayAppts: () => setShowTodayAppts(true),
    }),
    [],
  );

  return (
    <div className="mx-auto w-full max-w-5xl p-4">
      <WelcomeWizard
        open={showWelcome}
        steps={steps}
        companyName={usuario?.company?.name}
        company={usuario?.company}
        profileHref={usuario?.id ? `/dashboard/users/edit/${usuario.id}` : null}
        onClose={closeWelcome}
      />

      {/* Saludo */}
      <div className="mb-5">
        <h1 className="text-2xl font-bold text-gray-800">
          Hola{usuario?.name ? `, ${firstName(usuario.name)}` : ''}
        </h1>
        <p className="text-sm text-gray-500">
          {usuario?.local?.name || usuario?.company?.name || 'Tu negocio'} · Este
          es tu panel.
        </p>
      </div>

      {/* Buscador global: barra de acceso (solo en el Inicio). El atajo ⌘K y el
          escáner de código de barras funcionan en todo el CRM. */}
      {canQuickSearch && (
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event('pegazo-open-search'))}
          className="mb-5 flex w-full items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-left text-sm text-gray-400 shadow-sm transition hover:border-orange-300 hover:text-gray-600"
        >
          <MagnifyingGlassIcon className="h-5 w-5 flex-none text-gray-400" />
          <span className="flex-1 truncate">
            Buscar productos, clientes, facturas o código…
          </span>
          <kbd className="hidden flex-none rounded-md border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[11px] font-semibold text-gray-400 sm:inline">
            ⌘K
          </kbd>
        </button>
      )}

      {/* Checklist de primeros pasos (no aplica al barbero) */}
      {!isBarber && setupIncomplete && (
        <div className="mb-5 rounded-2xl border border-orange-100 bg-orange-50/60 p-5">
          <h2 className="text-base font-bold text-gray-800">Primeros pasos</h2>
          <p className="text-sm text-gray-500">
            Completa esto para empezar a trabajar con Pegazo.
          </p>
          <div className="mt-4 flex flex-col gap-2">
            {steps.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className={`flex items-center justify-between rounded-xl border px-4 py-3 transition ${
                  s.done
                    ? 'border-emerald-200 bg-emerald-50'
                    : 'border-gray-200 bg-white hover:border-orange-300'
                }`}
              >
                <span className="flex items-center gap-2 text-sm font-medium text-gray-800">
                  {s.done ? (
                    <CheckCircleIcon className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-gray-300" />
                  )}
                  <span className={s.done ? 'text-gray-400 line-through' : ''}>
                    {s.label}
                  </span>
                </span>
                {!s.done && (
                  <ArrowRightIcon className="h-4 w-4 text-orange-500" />
                )}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Panel de widgets personalizable */}
      <WidgetBoard data={data} actions={actions} />

      {/* Accesos rápidos (el barbero no crea nada: solo visualiza) */}
      {isBarber ? (
        <div className="mt-6">
          <Button
            variant="secondary"
            icon={CalendarDaysIcon}
            href="/dashboard/appointments"
          >
            Mis citas
          </Button>
        </div>
      ) : (
        <div className="mt-6">
          <h2 className="mb-2 text-sm font-bold text-gray-700">
            Accesos rápidos
          </h2>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" icon={PlusIcon} href="/dashboard/sales">
              Nueva {t.sale.toLowerCase()}
            </Button>
            {isServices && (
              <Button
                variant="add"
                icon={CalendarDaysIcon}
                href="/dashboard/appointments/new"
              >
                Nueva cita
              </Button>
            )}
            <Button
              variant="secondary"
              icon={CubeIcon}
              href="/dashboard/inventory"
            >
              {t.productPlural}
            </Button>
            <Button
              variant="secondary"
              icon={UsersIcon}
              href="/dashboard/customers"
            >
              {t.customerPlural}
            </Button>
          </div>
        </div>
      )}

      {showWeekly && (
        <MyWeeklyHistoryModal onClose={() => setShowWeekly(false)} />
      )}
      {detailPeriod && (
        <MyDetailModal
          period={detailPeriod}
          onClose={() => setDetailPeriod(null)}
        />
      )}
      {showTodayAppts && (
        <TodayAppointmentsModal
          initialRange="today"
          onClose={() => setShowTodayAppts(false)}
        />
      )}
      {showReactivate && (
        <ReactivateCustomersModal onClose={() => setShowReactivate(false)} />
      )}
      {showLowStock && (
        <LowStockModal
          items={lowStock}
          onClose={() => {
            setShowLowStock(false);
            getLowStock(activeLocal)
              .then((r) => setLowStock(r?.data || []))
              .catch(() => {});
          }}
        />
      )}
    </div>
  );
}
