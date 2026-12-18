'use client';

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircleIcon,
  XCircleIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/solid';
import {
  ClockIcon,
  ScissorsIcon,
  UserIcon,
  MapPinIcon,
} from '@heroicons/react/24/outline';

// Base del API para los endpoints públicos de confirmación de cita. Igual que en
// las páginas públicas de /booking: NEXT_PUBLIC_API_URL y, como respaldo en
// producción, la URL pública del API.
function resolveApiUrl() {
  let url = process.env.NEXT_PUBLIC_API_URL || '';
  if (
    !url ||
    (process.env.NODE_ENV === 'production' && url.includes('localhost'))
  ) {
    url = 'https://admineuropeatvstoreback-production.up.railway.app';
  }
  return url.replace(/\/$/, '');
}
const API_URL = resolveApiUrl();

export default function ConfirmAppointmentClient() {
  const searchParams = useSearchParams();
  const token = searchParams.get('t');

  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | notfound
  const [confirming, setConfirming] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus('notfound');
      return;
    }
    (async () => {
      try {
        const res = await fetch(
          `${API_URL}/appointments/confirm/by-token?t=${encodeURIComponent(
            token,
          )}`,
          { cache: 'no-store' },
        );
        if (!res.ok) throw new Error('not ok');
        const json = await res.json();
        const d = json?.data || json;
        setData(d);
        setConfirmed(!!d?.alreadyConfirmed);
        setStatus('ready');
      } catch {
        setStatus('notfound');
      }
    })();
  }, [token]);

  const handleConfirm = useCallback(async () => {
    if (!token || confirming) return;
    setConfirming(true);
    try {
      const res = await fetch(`${API_URL}/appointments/confirm/by-token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      if (!res.ok) throw new Error('not ok');
      setConfirmed(true);
    } catch {
      // Silencioso: el cliente puede reintentar.
    } finally {
      setConfirming(false);
    }
  }, [token, confirming]);

  const color = data?.business?.color || '#ea580c';

  if (status === 'loading') {
    return (
      <Centered>
        <CalendarDaysIcon className="mx-auto mb-3 h-12 w-12 animate-pulse text-orange-600" />
        <p className="text-sm text-gray-600">Cargando tu cita…</p>
      </Centered>
    );
  }

  if (status === 'notfound') {
    return (
      <Centered>
        <XCircleIcon className="mx-auto mb-4 h-14 w-14 text-gray-400" />
        <h2 className="mb-1 text-xl font-bold text-gray-800">
          No encontramos tu cita
        </h2>
        <p className="text-sm text-gray-500">
          El enlace no es válido o ya expiró. Si tienes dudas, escríbele a tu
          negocio por WhatsApp.
        </p>
      </Centered>
    );
  }

  const appt = data?.appointment || {};
  const cancelled = data?.cancelled;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-md overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
        {/* Encabezado con la marca del negocio */}
        <div
          className="flex flex-col items-center gap-3 px-6 py-7 text-center text-white"
          style={{ backgroundColor: color }}
        >
          {data?.business?.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={data.business.logo}
              alt={data?.business?.name || 'Negocio'}
              className="h-16 w-16 rounded-full bg-white object-contain p-1 shadow"
            />
          ) : null}
          <h1 className="text-lg font-bold leading-tight">
            {data?.business?.name || 'Tu cita'}
          </h1>
          {data?.customer?.name ? (
            <p className="text-sm text-white/90">
              Hola, {data.customer.name} 👋
            </p>
          ) : null}
        </div>

        {/* Detalle de la cita */}
        <div className="space-y-4 px-6 py-6">
          <Row
            icon={<CalendarDaysIcon className="h-5 w-5" />}
            label="Fecha"
            value={appt.dateLabel}
          />
          <Row
            icon={<ClockIcon className="h-5 w-5" />}
            label="Hora"
            value={appt.time}
          />
          <Row
            icon={<ScissorsIcon className="h-5 w-5" />}
            label="Servicio"
            value={appt.service}
          />
          <Row
            icon={<UserIcon className="h-5 w-5" />}
            label="Te atenderá"
            value={appt.professional}
          />
          <Row
            icon={<MapPinIcon className="h-5 w-5" />}
            label="Lugar"
            value={appt.place}
          />
        </div>

        {/* Acción */}
        <div className="border-t border-gray-100 px-6 py-6">
          {cancelled ? (
            <p className="text-center text-sm font-medium text-red-600">
              Esta cita fue cancelada.
            </p>
          ) : confirmed ? (
            <div className="flex flex-col items-center gap-2 text-center">
              <CheckCircleIcon className="h-12 w-12 text-green-500" />
              <p className="text-base font-semibold text-gray-800">
                ¡Tu asistencia está confirmada!
              </p>
              <p className="text-sm text-gray-500">Te esperamos 😊</p>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConfirm}
              disabled={confirming}
              className="w-full rounded-xl px-4 py-3 text-base font-semibold text-white shadow-sm transition active:scale-[.99] disabled:opacity-60"
              style={{ backgroundColor: color }}
            >
              {confirming ? 'Confirmando…' : 'Confirmar mi asistencia'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ icon, label, value }) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-gray-400">{icon}</span>
      <div>
        <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
        <p className="text-sm font-medium capitalize text-gray-800">{value}</p>
      </div>
    </div>
  );
}

function Centered({ children }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="max-w-sm text-center">{children}</div>
    </div>
  );
}
