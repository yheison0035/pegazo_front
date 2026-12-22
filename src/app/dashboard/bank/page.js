'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  BanknotesIcon,
  ClipboardDocumentIcon,
  CheckCircleIcon,
  ArrowPathIcon,
  SpeakerWaveIcon,
  TrashIcon,
  BookOpenIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import RoleGuard from '@/auth/roleGuard';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import { Roles, ALL_EXCEPT_BARBER } from '@/config/roles';
import Button from '@/components/ui/Button';
import AlertModal from '@/components/dashboard/modals/alertModal';
import ConfirmModal from '@/components/ui/ConfirmModal';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import BankSetupModal from '@/components/bank/BankSetupModal';
import { useAuth } from '@/context/authContext';
import { useConfirm } from '@/context/confirmContext';
import { useLocalScope } from '@/context/localScopeContext';
import { formatCOP, formatDateTime } from '@/lib/api/utils/utils';
import {
  announceDeposit,
  previewVoice,
  listSpanishVoices,
  getSelectedVoiceURI,
  setSelectedVoiceURI,
  onVoicesReady,
} from '@/lib/bankSound';
import {
  getBankStatus,
  getBankHealth,
  verifyBank,
  enableBank,
  disableBank,
  regenerateBankToken,
  setBankConfig,
  getBankDeposits,
  deleteBankDeposit,
  clearBankDeposits,
} from '@/lib/api/routes/bank';

// Sin barra final: si NEXT_PUBLIC_API_URL la trae, el enlace quedaría con "//"
// (p. ej. ...app//bank/sms/...) y NestJS/Railway responde 404 → no llega nada.
const API = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/+$/, '');

// Traduce el estado de salud del canal a un semáforo legible para el cliente.
function healthView(h) {
  const d = h?.daysSinceLast;
  const dias = (n) => `${n} día${n === 1 ? '' : 's'}`;
  switch (h?.status) {
    case 'ok':
      return {
        tone: 'ok',
        label: 'Recibiendo bien',
        desc: 'Las consignaciones están entrando con normalidad.',
      };
    case 'en_riesgo':
      return {
        tone: 'warn',
        label: `Activo, pero sin recibir hace ${dias(d ?? 0)}`,
        desc: 'No ha entrado ninguna consignación. Puede que el ayudante esté apagado o apuntando al enlace viejo. Revisa la conexión.',
        cta: 'first',
      };
    case 'roto':
      return {
        tone: 'bad',
        label: 'Tu ayudante usa el enlace viejo',
        desc: 'Se están recibiendo avisos con la llave anterior, así que no entran a Pegazo. Actualiza el ayudante con el enlace nuevo.',
        cta: 'reset',
      };
    case 'nunca':
      return {
        tone: 'info',
        label: 'Aún no ha entrado ninguna consignación',
        desc: 'Conéctalo con la guía paso a paso para empezar a recibir los avisos.',
        cta: 'first',
      };
    case 'off':
      return {
        tone: 'off',
        label: 'Desactivado',
        desc: 'Actívalo para recibir los avisos.',
      };
    default:
      return null;
  }
}

const HEALTH_TONE = {
  ok: { dot: 'bg-emerald-500', pill: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
  warn: { dot: 'bg-amber-500', pill: 'bg-amber-50 text-amber-800 ring-amber-200' },
  bad: { dot: 'bg-red-500', pill: 'bg-red-50 text-red-700 ring-red-200' },
  info: { dot: 'bg-blue-500', pill: 'bg-blue-50 text-blue-700 ring-blue-200' },
  off: { dot: 'bg-gray-400', pill: 'bg-gray-100 text-gray-600 ring-gray-200' },
};

export default function BankPage() {
  const { usuario, setUsuario } = useAuth();
  const confirm = useConfirm();
  const { activeLocal } = useLocalScope();
  const isOwner = ['SUPER_ADMIN', 'ADMIN'].includes(usuario?.role);

  // Refleja al instante el activar/desactivar en la sesión (y en localStorage),
  // así el aviso de voz empieza a funcionar sin tener que cerrar sesión.
  const syncSession = (enabled) => {
    if (!usuario || !setUsuario) return;
    const merged = {
      ...usuario,
      company: { ...(usuario.company || {}), bankNotifyEnabled: enabled },
    };
    setUsuario(merged);
    try {
      localStorage.setItem('usuario', JSON.stringify(merged));
    } catch {
      /* ignora */
    }
  };

  const [status, setStatus] = useState(null); // {enabled, token}
  const [health, setHealth] = useState(null); // {status, lastDepositAt, daysSinceLast, ...}
  const [deposits, setDeposits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [alert, setAlert] = useState({});
  const [toDelete, setToDelete] = useState(null); // id de registro a borrar
  const [clearing, setClearing] = useState(false); // confirmación de borrar todo
  const [ident, setIdent] = useState(''); // identificador en el banco
  const [email, setEmail] = useState(''); // correo donde llegan las confirmaciones
  const [shareToken, setShareToken] = useState(''); // enlace compartido a usar
  const [showSetup, setShowSetup] = useState(false); // modal guía paso a paso
  const [setupMode, setSetupMode] = useState('first'); // 'first' | 'reset'
  const [voices, setVoices] = useState([]); // voces en español de ESTE equipo
  const [voiceURI, setVoiceURI] = useState(''); // voz elegida (por equipo)

  // Carga la voz guardada en este equipo y la lista de voces disponibles.
  // Las voces llegan en diferido en algunos navegadores, por eso nos
  // suscribimos a onVoicesReady.
  useEffect(() => {
    setVoiceURI(getSelectedVoiceURI());
    const off = onVoicesReady(() => setVoices(listSpanishVoices()));
    return off;
  }, []);

  const chooseVoice = (uri) => {
    setVoiceURI(uri);
    setSelectedVoiceURI(uri);
    previewVoice(uri); // suena desde el clic (el navegador no bloquea)
  };

  const webhook = status?.token ? `${API}/bank/sms/${status.token}` : '';

  // Refresca SOLO el historial (esto sí corre en intervalo, no toca la config
  // que el dueño esté escribiendo).
  const loadDeposits = useCallback(async () => {
    try {
      const dep = await getBankDeposits({
        limit: 100,
        ...(activeLocal ? { localId: activeLocal } : {}),
      });
      setDeposits(dep?.data || []);
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'Error al cargar' });
    }
  }, [activeLocal]);

  // Estado de SALUD real del canal (recibiendo / sin recibir / roto / nunca).
  // Se refresca en el mismo intervalo que el historial para reflejar al instante
  // cuando entra una consignación (o cuando lleva días sin entrar).
  const loadHealth = useCallback(async () => {
    if (!isOwner) return;
    try {
      const h = await getBankHealth(activeLocal);
      if (h?.data) setHealth(h.data);
    } catch {
      /* ignora: no debe romper la pantalla */
    }
  }, [isOwner, activeLocal]);

  // Carga la configuración UNA sola vez (al entrar). No se re-consulta en
  // intervalo para no pisar lo que el dueño esté escribiendo.
  const loadStatus = useCallback(async () => {
    if (!isOwner) return;
    try {
      const st = await getBankStatus(activeLocal);
      if (st) {
        setStatus(st.data);
        setIdent(st.data?.identifier || '');
        setEmail(st.data?.email || '');
      }
    } catch {
      /* ignora: la config se puede reintentar recargando la página */
    }
  }, [isOwner, activeLocal]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([loadDeposits(), loadStatus(), loadHealth()]);
      setLoading(false);
    })();
  }, [loadDeposits, loadStatus, loadHealth]);
  // Tiempo real por SSE: al entrar una consignación el backend avisa y refrescamos
  // historial + semáforo de salud (sin tocar la config que el dueño esté escribiendo).
  useLiveRefresh(() => {
    loadDeposits();
    loadHealth();
  });

  const toggle = async () => {
    setBusy(true);
    try {
      const res = status?.enabled
        ? await disableBank(activeLocal)
        : await enableBank(activeLocal ? { localId: activeLocal } : {});
      setStatus((s) => ({ ...(s || {}), ...res.data }));
      syncSession(!!res.data?.enabled);
      loadHealth();
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo cambiar' });
    } finally {
      setBusy(false);
    }
  };

  // "Cambié de llave o de cuenta": un solo camino. Regenera el enlace (el viejo
  // deja de servir) y lanza el asistente de RECONFIGURACIÓN, que apaga el
  // ayudante anterior y lo deja montado de nuevo con el enlace nuevo, paso a
  // paso y sin dejar avanzar hasta confirmar cada parte.
  const reconfigure = async () => {
    if (
      !(await confirm({
        title: 'Cambié de llave o de cuenta',
        message:
          'Vamos a generar un enlace nuevo (el anterior dejará de funcionar) y te guiaremos paso a paso para dejar el ayudante bien configurado de nuevo. No podrás saltarte ningún paso, para que no quede a medias.',
        confirmText: 'Empezar',
        tone: 'primary',
      }))
    )
      return;
    setBusy(true);
    try {
      const res = await regenerateBankToken(activeLocal);
      setStatus((s) => ({ ...(s || {}), ...res.data }));
      setSetupMode('reset');
      setShowSetup(true);
    } catch (e) {
      setAlert({ type: 'error', message: e.message });
    } finally {
      setBusy(false);
    }
  };

  const copy = () => {
    navigator.clipboard?.writeText(webhook);
    setAlert({ type: 'success', message: 'Enlace copiado.' });
  };

  const saveConfig = async () => {
    setBusy(true);
    try {
      await setBankConfig({
        identifier: ident,
        email,
        ...(activeLocal ? { localId: activeLocal } : {}),
      });
      setAlert({ type: 'success', message: 'Configuración guardada.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo guardar' });
    } finally {
      setBusy(false);
    }
  };

  // Usar un enlace de otra empresa (compartir el mismo buzón).
  const useShared = async () => {
    const tk = shareToken.trim().replace(/.*\/bank\/sms\//, ''); // acepta URL o token
    if (!tk) return;
    setBusy(true);
    try {
      const res = await enableBank({
        token: tk,
        identifier: ident,
        ...(activeLocal ? { localId: activeLocal } : {}),
      });
      setStatus((s) => ({ ...(s || {}), ...res.data }));
      syncSession(true);
      setShareToken('');
      setAlert({ type: 'success', message: 'Enlace compartido aplicado.' });
    } catch (e) {
      setAlert({ type: 'error', message: e.message || 'No se pudo aplicar' });
    } finally {
      setBusy(false);
    }
  };

  // Prueba SOLO la voz y la notificación (no crea ningún registro en el
  // historial). Suena desde el clic, así el navegador no bloquea el audio.
  const test = () => {
    announceDeposit(50000, 'Juan de Prueba');
    setAlert({
      type: 'success',
      message:
        'Así se verá y sonará cuando entre una consignación real. (Esto es solo una prueba, no queda en el historial.)',
    });
  };

  const confirmDelete = async () => {
    try {
      await deleteBankDeposit(toDelete);
      setDeposits((d) => d.filter((x) => x.id !== toDelete));
      setToDelete(null);
    } catch (e) {
      setToDelete(null);
      setAlert({ type: 'error', message: e.message || 'No se pudo eliminar' });
    }
  };

  const confirmClear = async () => {
    try {
      await clearBankDeposits();
      setDeposits([]);
      setClearing(false);
    } catch (e) {
      setClearing(false);
      setAlert({ type: 'error', message: e.message || 'No se pudo borrar' });
    }
  };

  return (
    <RoleGuard allowedRoles={ALL_EXCEPT_BARBER}>
      <div className="w-full p-4 max-w-4xl mx-auto">
        <div className="mb-1 flex items-center gap-2">
          <BanknotesIcon className="h-7 w-7 text-orange-500" />
          <h1 className="text-2xl font-semibold text-gray-800">
            Consignaciones (banco)
          </h1>
        </div>
        <p className="mb-5 text-sm text-gray-500">
          Cuando entra una transferencia a tu cuenta, Pegazo lo anuncia con voz y
          notificación en tiempo real, con el valor y el nombre de quien consignó.
        </p>

        {/* Configuración (solo dueño/admin) */}
        {isOwner && (
          <div className="mb-6 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="font-semibold text-gray-800">
                  Aviso de consignaciones
                </h2>
                {(() => {
                  const hv = healthView(health);
                  if (!hv) {
                    return (
                      <p className="text-sm text-gray-500">
                        {status?.enabled
                          ? 'Activo: las consignaciones se anuncian solas.'
                          : 'Desactivado. Actívalo para recibir los avisos.'}
                      </p>
                    );
                  }
                  const tone = HEALTH_TONE[hv.tone] || HEALTH_TONE.off;
                  return (
                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${tone.pill}`}
                      >
                        <span className={`h-2 w-2 rounded-full ${tone.dot}`} />
                        {hv.label}
                      </span>
                      {hv.tone === 'ok' && health?.lastDepositAt && (
                        <span className="text-xs text-gray-400">
                          última: {formatDateTime(health.lastDepositAt)}
                        </span>
                      )}
                    </div>
                  );
                })()}
              </div>
              <Button
                variant={status?.enabled ? 'danger-soft' : 'primary'}
                onClick={toggle}
                loading={busy}
              >
                {status?.enabled ? 'Desactivar' : 'Activar'}
              </Button>
            </div>

            {/* Alerta contextual cuando algo no va bien (en riesgo / roto / nunca). */}
            {(() => {
              const hv = healthView(health);
              if (!hv || !['warn', 'bad', 'info'].includes(hv.tone)) return null;
              const tone = HEALTH_TONE[hv.tone];
              return (
                <div
                  className={`mt-4 flex flex-col gap-3 rounded-xl p-3 ring-1 sm:flex-row sm:items-center sm:justify-between ${tone.pill}`}
                >
                  <div className="flex items-start gap-2">
                    <ExclamationTriangleIcon className="h-5 w-5 flex-none" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold">{hv.label}</p>
                      <p className="text-xs opacity-90">{hv.desc}</p>
                    </div>
                  </div>
                  {status?.enabled && (
                    <button
                      type="button"
                      onClick={() => {
                        setSetupMode(hv.cta === 'reset' ? 'reset' : 'first');
                        setShowSetup(true);
                      }}
                      className="flex-none rounded-lg bg-white/80 px-3 py-2 text-xs font-bold text-gray-800 ring-1 ring-black/5 transition hover:bg-white"
                    >
                      {hv.cta === 'reset'
                        ? 'Actualizar el ayudante'
                        : 'Revisar la conexión'}
                    </button>
                  )}
                </div>
              );
            })()}

            {status?.enabled && webhook && (
              <div className="mt-4 space-y-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500">
                    Tu enlace (webhook) para el reenviador
                  </label>
                  <div className="mt-1 flex items-center gap-2">
                    <input
                      readOnly
                      value={webhook}
                      className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-xs text-gray-700"
                    />
                    <button
                      onClick={copy}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
                    >
                      <ClipboardDocumentIcon className="h-4 w-4" /> Copiar
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-500">
                      Correo donde recibes las confirmaciones del banco
                    </label>
                    <p className="mb-1 text-[11px] text-gray-400">
                      Es el correo al que tu banco te envía el aviso de cada pago
                      (Bancolombia, Nequi, Daviplata, etc.). Ahí conectarás el
                      reenviador para que las consignaciones lleguen a Pegazo.
                    </p>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="tucorreo@gmail.com"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-500">
                      Identificador de esta empresa en el banco
                    </label>
                    <p className="mb-1 text-[11px] text-gray-400">
                      Cómo aparece tu negocio en la notificación (nombre y/o
                      llave del QR). Solo hace falta si <b>varias empresas</b>{' '}
                      reciben en el mismo correo: separa cada consignación hacia
                      la correcta. Ej:{' '}
                      <code>{status?.companyName || 'MI EMPRESA'}, @millave</code>
                    </p>
                    <input
                      value={ident}
                      onChange={(e) => setIdent(e.target.value)}
                      placeholder="Nombre en el banco y/o @llave (separados por coma)"
                      className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button variant="primary" onClick={saveConfig} loading={busy}>
                      Guardar configuración
                    </Button>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                  <label className="text-xs font-semibold text-gray-500">
                    ¿Otra empresa usa el mismo buzón/cuenta?
                  </label>
                  <p className="mb-1 text-[11px] text-gray-400">
                    Pega aquí el enlace (o token) de la otra empresa para
                    compartir el mismo buzón. Así ambas reciben del mismo correo
                    y se separan por el identificador de arriba.
                  </p>
                  <div className="flex items-center gap-2">
                    <input
                      value={shareToken}
                      onChange={(e) => setShareToken(e.target.value)}
                      placeholder="Pega el enlace de la otra empresa"
                      className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-xs"
                    />
                    <Button
                      variant="secondary"
                      onClick={useShared}
                      disabled={busy || !shareToken.trim()}
                    >
                      Usar
                    </Button>
                  </div>
                </div>

                {/* Voz del aviso: voces reales instaladas en este equipo. */}
                <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-3">
                  <label className="text-xs font-semibold text-gray-500">
                    Voz del aviso
                  </label>
                  <p className="mb-2 text-[11px] text-gray-400">
                    Estas son las voces en español instaladas en este equipo.
                    Toca una para oírla y quedará elegida (se guarda solo en este
                    equipo).
                  </p>
                  {voices.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-gray-200 bg-white px-3 py-4 text-center text-[11px] text-gray-400">
                      Este equipo no tiene voces en español instaladas, o aún no
                      cargan. Se usará la voz por defecto del sistema. En
                      Windows/Mac puedes agregar más voces desde la configuración
                      de idioma del sistema.
                    </p>
                  ) : (
                    <div className="grid max-h-56 gap-2 overflow-y-auto sm:grid-cols-2">
                      {voices.map((v) => {
                        const sel = voiceURI === v.uri;
                        return (
                          <button
                            key={v.uri}
                            type="button"
                            onClick={() => chooseVoice(v.uri)}
                            className={`flex items-center gap-2 rounded-lg border p-2.5 text-left transition ${
                              sel
                                ? 'border-orange-500 ring-2 ring-orange-200'
                                : 'border-gray-200 hover:border-gray-300'
                            }`}
                          >
                            <SpeakerWaveIcon
                              className={`h-5 w-5 flex-none ${
                                sel ? 'text-orange-500' : 'text-gray-400'
                              }`}
                            />
                            <span className="block min-w-0 text-sm font-medium text-gray-800">
                              {v.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Una sola entrada clara: dos caminos, sin atajos confusos. */}
                <div className="grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSetupMode('first');
                      setShowSetup(true);
                    }}
                    className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-left transition hover:bg-blue-100"
                  >
                    <BookOpenIcon className="h-6 w-6 flex-none text-blue-600" />
                    <span>
                      <span className="block text-sm font-semibold text-blue-900">
                        Conectar por primera vez
                      </span>
                      <span className="block text-xs text-blue-800/70">
                        Te llevamos de la mano paso a paso, con tu enlace ya listo.
                      </span>
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={reconfigure}
                    disabled={busy}
                    className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-left transition hover:bg-amber-100 disabled:opacity-50"
                  >
                    <ArrowPathIcon className="h-6 w-6 flex-none text-amber-600" />
                    <span>
                      <span className="block text-sm font-semibold text-amber-900">
                        Cambié de llave o de cuenta
                      </span>
                      <span className="block text-xs text-amber-800/80">
                        Genera un enlace nuevo y reconfigura el ayudante desde cero.
                      </span>
                    </span>
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    icon={SpeakerWaveIcon}
                    onClick={test}
                  >
                    Probar voz y aviso
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Historial */}
        <div className="relative rounded-2xl border border-gray-100 bg-white shadow-sm">
          <LoadingOverlay show={loading} text="Cargando..." />
          <div className="flex items-center justify-between border-b border-gray-50 px-5 py-3">
            <h2 className="font-semibold text-gray-800">Últimas consignaciones</h2>
            {isOwner && deposits.length > 0 && (
              <button
                onClick={() => setClearing(true)}
                className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
              >
                <TrashIcon className="h-4 w-4" /> Borrar historial
              </button>
            )}
          </div>
          {deposits.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-gray-400">
              Aún no hay consignaciones registradas.
            </p>
          ) : (
            <div className="divide-y divide-gray-50">
              {deposits.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between gap-3 px-5 py-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-gray-800">
                      {formatCOP(d.amount)}
                      {d.senderName && (
                        <span className="font-normal text-gray-500">
                          {' '}
                          · {d.senderName}
                        </span>
                      )}
                    </p>
                    <p className="truncate text-[11px] text-gray-400">
                      {formatDateTime(d.createdAt)}
                      {d.reference ? ` · ${d.reference}` : ''}
                    </p>
                  </div>
                  <div className="flex flex-none items-center gap-2">
                    {d.seen && (
                      <CheckCircleIcon className="h-5 w-5 text-emerald-500" />
                    )}
                    {isOwner && (
                      <button
                        onClick={() => setToDelete(d.id)}
                        className="rounded-lg p-1 text-gray-300 hover:bg-red-50 hover:text-red-500"
                        title="Eliminar registro"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {showSetup && (
          <BankSetupModal
            webhook={webhook}
            correo={email}
            mode={setupMode}
            onSaveEmail={async (value) => {
              setEmail(value);
              await setBankConfig({
                email: value,
                ...(activeLocal ? { localId: activeLocal } : {}),
              });
            }}
            verify={async (since) => {
              const r = await verifyBank(since, activeLocal);
              return r?.data; // { verified, deposit }
            }}
            onClose={() => {
              setShowSetup(false);
              loadHealth(); // refresca el semáforo al cerrar el asistente
            }}
          />
        )}

        <AlertModal
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert({})}
        />

        <ConfirmModal
          open={!!toDelete}
          title="¿Eliminar este registro?"
          message="Se quitará esta consignación del historial de Pegazo (no afecta tu cuenta del banco)."
          confirmText="Eliminar"
          tone="danger"
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />

        <ConfirmModal
          open={clearing}
          title="¿Borrar todo el historial?"
          message="Se eliminarán todas las consignaciones registradas en Pegazo. Esto no afecta tu cuenta del banco."
          confirmText="Borrar todo"
          tone="danger"
          onConfirm={confirmClear}
          onCancel={() => setClearing(false)}
        />
      </div>
    </RoleGuard>
  );
}
