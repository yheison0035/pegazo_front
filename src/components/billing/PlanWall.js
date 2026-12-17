'use client';

// Aviso de ACTIVACION para empresas AUTO-REGISTRADAS. Toda empresa que se
// registró sola por /register (selfRegistered) y aún no ha hecho su primer pago
// ve el CRM COMPLETO, armado a su medida, pero NO puede registrar nada hasta
// activarse. En vez de tapar todo el panel con un muro, mostramos un banner no
// bloqueante que invita a activar el negocio por el CHAT DE SOPORTE INTERNO
// (donde pedimos los datos para el pago). Las creadas por la plataforma NO lo
// ven. Desaparece cuando la plataforma ACTIVA la empresa (le quita la marca) o
// mientras tenga días gratis vigentes. El backend refuerza el bloqueo de
// escrituras (SubscriptionInterceptor → REGISTRATION_PENDING), que a su vez
// abre este mismo chat prellenado al intentar crear algo sin pagar.

import { useAuth } from '@/context/authContext';
import { openSupportChat, ACTIVATION_PREFILL } from '@/lib/support';
import { SparklesIcon } from '@heroicons/react/24/solid';
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';

// Día(s) de gracia (calendario) — IGUAL que el backend y PaymentWall. Mientras
// haya días gratis vigentes (paidUntil + gracia >= hoy), el negocio trabaja
// normal y este aviso NO aparece.
const GRACE_DAYS = 1;
function hasActiveFreeWindow(paidUntil) {
  if (!paidUntil) return false;
  const base = new Date(paidUntil);
  if (Number.isNaN(base.getTime())) return false;
  base.setUTCDate(base.getUTCDate() + GRACE_DAYS);
  const deadlineYmd = base.toISOString().slice(0, 10);
  let todayYmd;
  try {
    todayYmd = new Date().toLocaleDateString('en-CA', {
      timeZone: 'America/Bogota',
    });
  } catch {
    todayYmd = new Date().toISOString().slice(0, 10);
  }
  return todayYmd <= deadlineYmd;
}

export default function PlanWall() {
  const { usuario, logout } = useAuth();

  const company = usuario?.company;
  const isPlatform = usuario?.role === 'SUPER_PLATFORM_ADMIN';
  // IMPORTANTE: el modo soporte (impersonación) NO se exime: debe ver EXACTAMENTE
  // lo mismo que el dueño. Solo evaluamos con el perfil completo (/auth/me trae
  // la clave `selfRegistered`); el shape del login no la incluye y no debe
  // disparar el aviso por un instante.
  const hasProfile = !!company && 'selfRegistered' in company;
  const blocked =
    !isPlatform &&
    hasProfile &&
    company.selfRegistered === true &&
    !hasActiveFreeWindow(company.paidUntil);

  if (!blocked) return null;

  const activar = () => {
    const nombre = company?.name ? ` "${company.name}"` : '';
    openSupportChat(
      `Hola, quiero activar mi negocio${nombre} para empezar a usar el CRM. ` +
        '¿Me pueden indicar los datos para realizar el pago?'
    );
  };

  return (
    <div className="mb-4 overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-violet-50 shadow-sm">
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-10 w-10 flex-none items-center justify-center rounded-full bg-indigo-600 text-white">
            <SparklesIcon className="h-5 w-5" />
          </span>
          <div className="text-sm text-indigo-900">
            <p className="font-bold">
              {company?.name ? `${company.name}, tu` : 'Tu'} CRM ya está armado a
              tu medida.
            </p>
            <p className="mt-0.5 text-indigo-800/90">
              Puedes explorarlo todo. Para empezar a{' '}
              <b>registrar ventas, clientes o citas</b>, activa tu negocio: te
              pasamos los datos del pago por el chat de soporte.
            </p>
          </div>
        </div>
        <div className="flex flex-none items-center gap-2 sm:flex-col sm:items-stretch">
          <button
            onClick={activar}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
          >
            <ChatBubbleLeftRightIcon className="h-5 w-5" />
            Activar mi negocio
          </button>
          <button
            onClick={logout}
            className="rounded-xl px-3 py-1.5 text-xs font-medium text-indigo-400 transition hover:text-indigo-600"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    </div>
  );
}

export { hasActiveFreeWindow, ACTIVATION_PREFILL };
