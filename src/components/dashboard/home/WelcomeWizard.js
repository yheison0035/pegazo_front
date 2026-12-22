'use client';

import { useRouter } from 'next/navigation';
import { createPortal } from 'react-dom';
import {
  SparklesIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  KeyIcon,
} from '@heroicons/react/24/outline';
import { TOGGLEABLE_MODULES } from '@/config/modules';

// Etiquetas amables de módulo para el resumen "tu CRM quedó así".
const MODULE_LABEL = Object.fromEntries(
  TOGGLEABLE_MODULES.map((m) => [m.key, m.label]),
);
const labelFor = (k) => MODULE_LABEL[k] || k;

// Asistente de bienvenida para el primer ingreso de un negocio nuevo. Muestra:
//  1) un resumen "tu CRM quedó armado a tu medida" (si el cliente usó el
//     asistente de alta, i.e. la empresa trae `enabledModules`),
//  2) los primeros pasos (ya adaptados a la terminología del tipo de negocio) y
//     lleva al dueño al primero que falta,
//  3) qué termina de montar el equipo (tienda online, diseño, pasarela, avisos).
// Se muestra una sola vez por empresa.
export default function WelcomeWizard({
  open,
  steps = [],
  companyName,
  company,
  profileHref,
  onClose,
}) {
  const router = useRouter();
  // Sin ventana (SSR) no hay dónde montar el portal.
  if (!open || typeof document === 'undefined') return null;

  const goChangePassword = () => {
    onClose?.();
    if (profileHref) router.push(profileHref);
  };

  const modules = Array.isArray(company?.enabledModules)
    ? company.enabledModules
    : [];
  const aMedida = modules.length > 0; // armado por el asistente de alta
  const wantsWebsite = !!company?.onboarding?.wantsWebsite;
  // Ya tiene la tienda online montada (dominio vinculado y habilitada).
  const hasOnlineStore = !!(company?.websiteEnabled && company?.domain);
  // Solo mencionamos la tienda online a quien la pidió o ya la tiene; a los
  // demás no se les ofrece aquí (el punto 8 del CRM: nada de tienda si no aplica).
  const showStoreLine = wantsWebsite || hasOnlineStore;

  const firstPending = steps.find((s) => !s.done) || steps[0];
  const start = () => {
    onClose?.();
    if (firstPending?.href) router.push(firstPending.href);
  };

  // Portal a document.body: el contenido de /dashboard vive en un stacking
  // context propio (`isolate`), así que un modal ahí dentro quedaría por debajo
  // del menú lateral (z-50). Montándolo en el body escapa de ese contexto y
  // queda por encima de todo (incluido el menú móvil).
  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4 sm:p-6">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-5">
          <div className="flex items-center gap-2 text-white">
            <SparklesIcon className="h-6 w-6" />
            <h2 className="text-lg font-bold">¡Bienvenido a Pegazo!</h2>
          </div>
          <p className="mt-1 text-sm text-white/90">
            {companyName ? `${companyName}, ` : ''}
            {aMedida
              ? 'tu CRM quedó armado a tu medida. Ya puedes empezar a trabajar.'
              : 'ya dejamos Pegazo adaptado a tu negocio. Empieza con estos pasos:'}
          </p>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Primer ingreso: entraste con una contraseña temporal. Invita a
              cambiarla por una propia desde el perfil. */}
          {profileHref && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-gray-800">
                <KeyIcon className="h-5 w-5 text-amber-500" />
                Cambia tu contraseña
              </p>
              <p className="mt-1 text-xs text-gray-600">
                Entraste con una contraseña temporal. Por tu seguridad,
                cámbiala por una tuya desde tu perfil.
              </p>
              <button
                type="button"
                onClick={goChangePassword}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-600"
              >
                Cambiar mi contraseña
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Resumen del CRM armado por el asistente de alta */}
          {aMedida && (
            <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-gray-800">
                <CheckCircleIcon className="h-5 w-5 text-orange-500" />
                Tu CRM quedó armado con {modules.length} funciones
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {modules.map((m) => (
                  <span
                    key={m}
                    className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-gray-600 ring-1 ring-gray-200"
                  >
                    {labelFor(m)}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Primeros pasos */}
          {steps.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-bold text-gray-800">
                Empieza con estos pasos:
              </p>
              <div className="space-y-2">
                {steps.map((s, i) => (
                  <div
                    key={s.label}
                    className={`flex items-center justify-between rounded-xl border px-4 py-3 ${
                      s.done
                        ? 'border-emerald-200 bg-emerald-50'
                        : 'border-gray-200 bg-white'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm font-medium text-gray-800">
                      {s.done ? (
                        <CheckCircleIcon className="h-5 w-5 text-emerald-500" />
                      ) : (
                        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-100 text-xs font-bold text-orange-600">
                          {i + 1}
                        </span>
                      )}
                      <span className={s.done ? 'text-gray-400 line-through' : ''}>
                        {s.label}
                      </span>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Qué termina de montar el equipo (fuera del alcance del asistente) */}
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-sm font-bold text-gray-800">
              Nuestro equipo te ayuda con el resto
            </p>
            <p className="mt-1 text-xs text-gray-500">
              Tu CRM ya está listo para trabajar. Nos encargamos de montar contigo:
            </p>
            <ul className="mt-2 space-y-1.5">
              {[
                showStoreLine
                  ? 'Tu tienda online (la que pediste en el registro)'
                  : null,
                'El diseño y la marca de tu negocio',
                'La pasarela de pagos',
                'Las notificaciones de transferencias bancarias en tiempo real',
              ]
                .filter(Boolean)
                .map((it) => (
                <li
                  key={it}
                  className="flex items-start gap-2 text-xs text-gray-600"
                >
                  <ArrowRightIcon className="mt-0.5 h-3.5 w-3.5 flex-none text-orange-400" />
                  {it}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-gray-100 px-6 py-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Explorar por mi cuenta
          </button>
          {firstPending?.href && (
            <button
              type="button"
              onClick={start}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-2 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Empezar ahora <ArrowRightIcon className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
