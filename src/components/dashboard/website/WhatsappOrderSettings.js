'use client';

import { useEffect, useState } from 'react';
import {
  ChatBubbleLeftRightIcon,
  CheckBadgeIcon,
  EyeIcon,
  EyeSlashIcon,
  ClipboardDocumentIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import { useToast } from '@/context/toastContext';
import {
  getWhatsappOrderConfig,
  updateWhatsappOrderConfig,
} from '@/lib/api/routes/company';

const inputCls =
  'w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20';

// Configura el WhatsApp Business PROPIO de la tienda para enviar al cliente la
// confirmación del pedido (con su número/marca). Si no se configura, la
// confirmación se envía solo por correo.
export default function WhatsappOrderSettings() {
  const toast = useToast();
  const [form, setForm] = useState({
    whatsappPhoneId: '',
    whatsappOrderTemplate: '',
    whatsappConfirmedTemplate: '',
    whatsappLang: 'es',
    whatsappToken: '', // solo se envía si el dueño escribe uno nuevo
  });
  const [hasToken, setHasToken] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [confirmUrlBase, setConfirmUrlBase] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await getWhatsappOrderConfig();
        setForm((f) => ({
          ...f,
          whatsappPhoneId: data?.whatsappPhoneId || '',
          whatsappOrderTemplate: data?.whatsappOrderTemplate || '',
          whatsappConfirmedTemplate: data?.whatsappConfirmedTemplate || '',
          whatsappLang: data?.whatsappLang || 'es',
          whatsappToken: '',
        }));
        setHasToken(!!data?.hasToken);
        setEnabled(!!data?.whatsappEnabled);
        setConfirmUrlBase(data?.confirmUrlBase || '');
      } catch (e) {
        toast.show({ type: 'error', message: e.message || 'Error al cargar' });
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await updateWhatsappOrderConfig(form);
      setHasToken(!!data?.hasToken);
      setEnabled(!!data?.whatsappEnabled);
      setForm((f) => ({ ...f, whatsappToken: '' }));
      toast.show({ type: 'success', message: 'WhatsApp de pedidos guardado' });
    } catch (e) {
      toast.show({ type: 'error', message: e.message || 'No se pudo guardar' });
    } finally {
      setSaving(false);
    }
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(confirmUrlBase);
      toast.show({ type: 'success', message: 'URL copiada' });
    } catch {
      /* noop */
    }
  };

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-100 text-green-600">
            <ChatBubbleLeftRightIcon className="h-6 w-6" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">
              Confirmación por WhatsApp
            </h3>
            <p className="text-xs text-gray-500">
              Opcional. Envía la confirmación desde el WhatsApp propio de tu
              tienda. Si lo dejas vacío, se envía igual por nuestro WhatsApp.
            </p>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            enabled
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-sky-50 text-sky-700'
          }`}
        >
          {enabled && <CheckBadgeIcon className="h-4 w-4" />}
          {enabled ? 'Tu número activo' : 'Enviando por Pegazo'}
        </span>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Cargando…</p>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-600">
                Phone Number ID
              </label>
              <input
                className={inputCls}
                value={form.whatsappPhoneId}
                onChange={set('whatsappPhoneId')}
                placeholder="Ej. 123456789012345"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-600">
                Nombre de la plantilla
              </label>
              <input
                className={inputCls}
                value={form.whatsappOrderTemplate}
                onChange={set('whatsappOrderTemplate')}
                placeholder="Ej. confirmacion_pedido"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-600">
                Plantilla de acuse (opcional)
              </label>
              <input
                className={inputCls}
                value={form.whatsappConfirmedTemplate}
                onChange={set('whatsappConfirmedTemplate')}
                placeholder="Ej. pedido_confirmado"
                autoComplete="off"
                spellCheck={false}
              />
              <p className="mt-1 text-[11px] leading-snug text-gray-400">
                Se envía cuando el cliente confirma, para avisarle que ya quedó
                confirmado (nombre y código del pedido).
              </p>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-600">
                Idioma de la plantilla
              </label>
              <input
                className={inputCls}
                value={form.whatsappLang}
                onChange={set('whatsappLang')}
                placeholder="es"
                autoComplete="off"
                spellCheck={false}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-gray-600">
                Token de acceso {hasToken ? '(ya guardado)' : ''}
              </label>
              <div className="relative">
                <input
                  type={showToken ? 'text' : 'password'}
                  className={`${inputCls} pr-10`}
                  value={form.whatsappToken}
                  onChange={set('whatsappToken')}
                  placeholder={
                    hasToken ? '•••••••• (déjalo vacío para no cambiarlo)' : 'Pega el token de Meta'
                  }
                  autoComplete="off"
                  spellCheck={false}
                />
                <button
                  type="button"
                  onClick={() => setShowToken((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                >
                  {showToken ? (
                    <EyeSlashIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* URL exacta para el botón de la plantilla en Meta */}
          {confirmUrlBase && (
            <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-3">
              <p className="text-xs font-semibold text-gray-700">
                En Meta, el botón URL de tu plantilla debe apuntar exactamente a:
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                <code className="min-w-0 flex-1 truncate rounded-lg bg-white px-2.5 py-1.5 text-xs text-gray-700">
                  {confirmUrlBase}
                </code>
                <button
                  type="button"
                  onClick={copyUrl}
                  title="Copiar"
                  className="flex-none rounded-lg border border-gray-200 p-1.5 text-gray-500 hover:bg-white"
                >
                  <ClipboardDocumentIcon className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
                Crea en el Administrador de WhatsApp una plantilla de categoría{' '}
                <b>Utilidad</b> con cabecera de <b>imagen</b> y <b>5 variables</b>{' '}
                en el cuerpo, en este orden: <b>{'{{1}}'} tienda</b>,{' '}
                <b>{'{{2}}'} nombre</b>, <b>{'{{3}}'} código del pedido</b>,{' '}
                <b>{'{{4}}'} productos</b> y <b>{'{{5}}'} total</b>; más un botón de{' '}
                <b>URL dinámica</b> con esa dirección. Si no configuras tu propio
                WhatsApp, la confirmación se envía desde nuestro número.
              </p>
            </div>
          )}

          <div className="flex justify-end">
            <Button variant="primary" onClick={save} loading={saving}>
              Guardar
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
