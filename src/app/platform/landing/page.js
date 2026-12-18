'use client';

import { useCallback, useEffect, useState } from 'react';
import RoleGuard from '@/auth/roleGuard';
import { useToast } from '@/context/toastContext';
import {
  ChatBubbleLeftRightIcon,
  ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline';
import {
  getPlatformSettings,
  updatePlatformSettings,
} from '@/lib/api/routes/platformSettings';

function PlatformLandingInner() {
  const toast = useToast();
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getPlatformSettings();
      setPhone(data?.landingPhone || '');
    } catch (e) {
      toast.show({ type: 'error', message: e.message || 'Error al cargar' });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await updatePlatformSettings({ landingPhone: phone });
      setPhone(data?.landingPhone || phone);
      toast.show({ type: 'success', message: 'Número actualizado' });
    } catch (e) {
      toast.show({ type: 'error', message: e.message || 'No se pudo guardar' });
    } finally {
      setSaving(false);
    }
  };

  const digits = String(phone || '').replace(/\D/g, '');
  const waUrl = `https://wa.me/${digits}`;

  return (
    <div className="w-full max-w-2xl p-4">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
          <ChatBubbleLeftRightIcon className="h-6 w-6" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold">Landing — Cotizar</h1>
          <p className="text-sm text-gray-500">
            Número de WhatsApp al que llegan las cotizaciones desde pegazo.co.
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <label className="mb-1 block text-sm font-semibold text-gray-700">
          Número de WhatsApp
        </label>
        <input
          type="tel"
          inputMode="numeric"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="3133274389"
          disabled={loading}
          className="w-full rounded-xl border border-gray-300 px-3 py-2.5 text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30 disabled:opacity-60"
        />
        <p className="mt-1.5 text-xs text-gray-500">
          Puedes escribirlo con o sin indicativo. Si pones 10 dígitos, se le
          antepone <strong>57</strong> automáticamente. Se usa en los botones
          “Registrarme por WhatsApp” de la landing, el login y el blog.
        </p>

        {digits && (
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-orange-600 hover:underline"
          >
            Probar enlace: {waUrl}
            <ArrowTopRightOnSquareIcon className="h-4 w-4" />
          </a>
        )}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={save}
            disabled={saving || loading || !digits}
            className="rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-50"
          >
            {saving ? 'Guardando…' : 'Guardar'}
          </button>
        </div>
      </div>

      <p className="mt-4 text-xs text-gray-400">
        El cambio se refleja en la landing en pocos minutos (se cachea ~5 min).
      </p>
    </div>
  );
}

export default function PlatformLandingPage() {
  return (
    <RoleGuard allowedRoles={['SUPER_PLATFORM_ADMIN']}>
      <PlatformLandingInner />
    </RoleGuard>
  );
}
