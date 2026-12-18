'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  UserPlusIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ChatBubbleLeftRightIcon,
  PaperAirplaneIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  IdentificationIcon,
  TrashIcon,
  ArchiveBoxArrowDownIcon,
  ArchiveBoxXMarkIcon,
  ChevronDownIcon,
  PencilSquareIcon,
} from '@heroicons/react/24/outline';
import RoleGuard from '@/auth/roleGuard';
import { useToast } from '@/context/toastContext';
import { useConfirm } from '@/context/confirmContext';
import Button from '@/components/ui/Button';
import {
  listPlatformLeads,
  getPlatformLead,
  updatePlatformLead,
  replyPlatformLead,
  archivePlatformLead,
  unarchivePlatformLead,
  deletePlatformLead,
  simulatePlatformLead,
} from '@/lib/api/routes/platformLeads';

const STATUS_META = {
  NUEVO: { label: 'Nuevo', cls: 'bg-gray-100 text-gray-700' },
  EN_CURSO: { label: 'En curso', cls: 'bg-blue-100 text-blue-700' },
  CALIFICADO: { label: 'Registro completo', cls: 'bg-indigo-100 text-indigo-700' },
  NUEVO_TIPO: { label: 'Crear vertical', cls: 'bg-amber-100 text-amber-800' },
  HUMANO: { label: 'Quiere humano', cls: 'bg-orange-100 text-orange-700' },
  GANADO: { label: 'Ganado', cls: 'bg-green-100 text-green-700' },
  PERDIDO: { label: 'Perdido', cls: 'bg-rose-100 text-rose-700' },
};
const STATUS_ORDER = Object.keys(STATUS_META);

function StatusChip({ status }) {
  const m = STATUS_META[status] || STATUS_META.NUEVO;
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${m.cls}`}>
      {m.label}
    </span>
  );
}

function waLink(phone) {
  return `https://wa.me/${(phone || '').replace(/\D/g, '')}`;
}
function fmtDate(d) {
  if (!d) return '';
  try {
    return new Date(d).toLocaleString('es-CO', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

// ── Burbujas de conversación (WhatsApp style) ──
function Bubble({ direction, text, options }) {
  const isBot = direction === 'OUT';
  return (
    <div className={`flex ${isBot ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
          isBot
            ? 'rounded-br-sm bg-emerald-600 text-white'
            : 'rounded-bl-sm bg-white text-gray-800 shadow-sm ring-1 ring-gray-200'
        }`}
      >
        <span>{text}</span>
        {options?.length ? (
          <div className="mt-2 flex flex-wrap gap-1">
            {options.map((o) => (
              <span
                key={o.id}
                className="rounded-full bg-white/20 px-2 py-0.5 text-[11px] font-medium ring-1 ring-white/40"
              >
                {o.label}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Ficha del prospecto: perfil + transcripción + estado + notas.
// ─────────────────────────────────────────────────────────────
function LeadDetail({ id, onClose, onSaved }) {
  const toast = useToast();
  const confirm = useConfirm();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);

  // Carga inicial (con spinner) y fija estado/notas editables.
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getPlatformLead(id);
      setLead(data);
      setStatus(data.status);
      setNotes(data.notes || '');
    } catch (e) {
      toast.show({ type: 'error', message: e.message || 'Error al cargar' });
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  // Refresco silencioso: solo actualiza la conversación/perfil, sin tocar lo que
  // la persona está editando (estado/notas) ni mostrar "Cargando…".
  const refresh = useCallback(async () => {
    try {
      const { data } = await getPlatformLead(id);
      setLead(data);
    } catch {
      /* silencioso: es un sondeo en segundo plano */
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Tiempo real: refresca la conversación cada 4 s mientras el modal está abierto.
  useEffect(() => {
    const t = setInterval(() => {
      refresh();
    }, 4000);
    return () => clearInterval(t);
  }, [refresh]);

  const save = async () => {
    setSaving(true);
    try {
      await updatePlatformLead(id, { status, notes });
      toast.show({ type: 'success', message: 'Guardado' });
      await refresh();
      onSaved?.(); // refresca la lista de fondo; NO cierra el modal
    } catch (e) {
      toast.show({ type: 'error', message: e.message || 'Error al guardar' });
    } finally {
      setSaving(false);
    }
  };

  const sendReply = async () => {
    const text = reply.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      const { data } = await replyPlatformLead(id, text);
      setLead(data);
      setStatus(data.status);
      setReply('');
      onSaved?.();
    } catch (e) {
      toast.show({ type: 'error', message: e.message || 'No se pudo enviar' });
    } finally {
      setSending(false);
    }
  };

  const [busy, setBusy] = useState(false);

  const toggleArchive = async () => {
    setBusy(true);
    try {
      if (lead.archived) {
        await unarchivePlatformLead(id);
        toast.show({ type: 'success', message: 'Prospecto desarchivado' });
      } else {
        await archivePlatformLead(id);
        toast.show({ type: 'success', message: 'Prospecto archivado' });
      }
      onSaved?.();
      onClose?.();
    } catch (e) {
      toast.show({ type: 'error', message: e.message || 'Error al archivar' });
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (
      !(await confirm({
        title: 'Eliminar prospecto',
        message:
          '¿Seguro que deseas eliminar este prospecto y TODA su conversación? Esta acción no se puede deshacer.',
        confirmText: 'Eliminar',
        cancelText: 'Cancelar',
        tone: 'danger',
      }))
    )
      return;
    setBusy(true);
    try {
      await deletePlatformLead(id);
      toast.show({ type: 'success', message: 'Prospecto eliminado' });
      onSaved?.();
      onClose?.();
    } catch (e) {
      toast.show({ type: 'error', message: e.message || 'Error al eliminar' });
    } finally {
      setBusy(false);
    }
  };

  const p = lead?.profile || {};

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-end bg-black/40">
      <div className="flex h-full w-full max-w-xl flex-col bg-gray-50 shadow-xl">
        {/* Encabezado */}
        <div className="flex items-center justify-between border-b bg-white px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              {lead?.name || 'Prospecto'}
            </h2>
            {lead?.phone ? (
              <a
                href={waLink(lead.phone)}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-emerald-600 hover:underline"
              >
                +{lead.phone} · abrir WhatsApp
              </a>
            ) : null}
          </div>
          <div className="flex items-center gap-1">
            {lead ? (
              <>
                <button
                  onClick={toggleArchive}
                  disabled={busy}
                  title={lead.archived ? 'Desarchivar' : 'Archivar'}
                  className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
                >
                  {lead.archived ? (
                    <ArchiveBoxXMarkIcon className="h-5 w-5" />
                  ) : (
                    <ArchiveBoxArrowDownIcon className="h-5 w-5" />
                  )}
                </button>
                <button
                  onClick={remove}
                  disabled={busy}
                  title="Eliminar"
                  className="rounded-full p-1.5 text-gray-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </>
            ) : null}
            <button
              onClick={onClose}
              title="Cerrar"
              className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-gray-500">Cargando…</div>
        ) : lead ? (
          <div className="flex-1 overflow-y-auto">
            {lead.escalated ? (
              <div className="flex items-start gap-2 border-b bg-amber-50 px-5 py-3 text-sm text-amber-800">
                <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 flex-none" />
                <span>{lead.escalationReason || 'Escalado a una persona'}</span>
              </div>
            ) : null}

            {/* Perfil capturado */}
            <div className="grid grid-cols-2 gap-3 px-5 py-4 text-sm">
              <Field label="Negocio" value={lead.businessTypeLabel} />
              <Field label="Vertical" value={lead.vertical} />
              <Field label="Ciudad" value={lead.city} />
              <Field label="Vende" value={p.sells} />
              <Field label="Sedes" value={p.locals === 'VARIAS' ? 'Varias' : p.locals === 'UNA' ? 'Una' : ''} />
              <Field label="Dolor" value={p.pain} />
              <Field label="Hoy usa" value={p.currentSystem} />
              <Field label="Origen" value={lead.source} />
            </div>

            {/* Datos de registro para crear credenciales */}
            {p.fullName ||
            p.idNumber ||
            p.cellphone ||
            p.companyEmail ||
            p.birthDate ||
            p.companyName ||
            p.nit ? (
              <div className="border-t bg-indigo-50/40 px-5 py-4">
                <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                  <IdentificationIcon className="h-4 w-4" /> Datos de registro
                  <span className="font-normal text-gray-400">· para crear credenciales</span>
                </h3>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Field label="Nombre completo" value={p.fullName} />
                  <Field label="Cédula" value={p.idNumber} />
                  <Field label="Celular" value={p.cellphone} />
                  <Field label="Correo empresa" value={p.companyEmail} />
                  <Field label="Nacimiento" value={p.birthDate} />
                  <Field label="Empresa" value={p.companyName} />
                  <Field label="NIT" value={p.nit} />
                </div>
              </div>
            ) : null}

            {/* Transcripción */}
            <div className="border-t px-5 py-4">
              <h3 className="mb-3 flex items-center gap-1.5 text-sm font-semibold text-gray-700">
                <ChatBubbleLeftRightIcon className="h-4 w-4" /> Conversación
              </h3>
              <div className="flex flex-col gap-2">
                {(lead.messages || []).map((m) => (
                  <Bubble
                    key={m.id}
                    direction={m.direction}
                    text={m.text}
                    options={m.meta?.options}
                  />
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* Pie: responder al cliente + estado + notas */}
        {lead ? (
          <div className="space-y-3 border-t bg-white px-5 py-4">
            {/* Responder al cliente por WhatsApp (una persona toma la conversación) */}
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">
                Responder al cliente por WhatsApp
              </label>
              <div className="flex items-end gap-2">
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      sendReply();
                    }
                  }}
                  placeholder="Escribe tu mensaje… (Enter envía · Shift+Enter salto de línea)"
                  rows={2}
                  className="flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
                <Button
                  onClick={sendReply}
                  disabled={sending || !reply.trim()}
                  icon={PaperAirplaneIcon}
                >
                  {sending ? 'Enviando…' : 'Enviar'}
                </Button>
              </div>
              <p className="mt-1 text-xs text-gray-400">
                Al enviar, el bot deja de responder automáticamente y tú continúas la
                conversación en tiempo real.
              </p>
            </div>

            <div className="flex items-center gap-3 border-t pt-3">
              <label className="text-sm font-medium text-gray-700">Estado</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-emerald-500 focus:outline-none"
              >
                {STATUS_ORDER.map((s) => (
                  <option key={s} value={s}>
                    {STATUS_META[s].label}
                  </option>
                ))}
              </select>
            </div>
            {/* Notas internas: acordeón colapsado para evitar ediciones por error */}
            <div className="rounded-lg border border-gray-200">
              <button
                type="button"
                onClick={() => setNotesOpen((o) => !o)}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                <span className="flex items-center gap-1.5">
                  <PencilSquareIcon className="h-4 w-4 text-gray-400" />
                  Notas internas del equipo
                  {notes?.trim() ? (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-normal text-emerald-700">
                      con notas
                    </span>
                  ) : null}
                </span>
                <ChevronDownIcon
                  className={`h-4 w-4 text-gray-400 transition-transform ${
                    notesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {notesOpen ? (
                <div className="border-t border-gray-100 p-3">
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Notas internas del equipo (no las ve el cliente)…"
                    rows={3}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              ) : !notes?.trim() ? (
                <p className="px-3 pb-2 text-xs text-gray-400">
                  Despliega para agregar una nota interna.
                </p>
              ) : null}
            </div>
            <div className="flex justify-end">
              <Button onClick={save} disabled={saving}>
                {saving ? 'Guardando…' : 'Guardar'}
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function Field({ label, value }) {
  return (
    <div>
      <div className="text-xs uppercase tracking-wide text-gray-400">{label}</div>
      <div className="text-gray-800">{value || '—'}</div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Simulador: prueba el bot sin WhatsApp.
// ─────────────────────────────────────────────────────────────
function Simulator({ onClose }) {
  const toast = useToast();
  const phoneRef = useRef(
    '5700' + Math.floor(1000000 + Math.random() * 8999999).toString(),
  );
  const [msgs, setMsgs] = useState([]); // {from:'bot'|'user', text, options, style}
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [terminal, setTerminal] = useState(false);
  const scrollRef = useRef(null);

  const push = (m) => setMsgs((prev) => [...prev, m]);

  const send = useCallback(
    async ({ optionId, text, reset }) => {
      setBusy(true);
      try {
        const { data } = await simulatePlatformLead({
          phone: phoneRef.current,
          optionId,
          text,
          reset,
        });
        push({
          from: 'bot',
          text: data.reply.text,
          options: data.reply.options,
          style: data.reply.optionsStyle,
        });
        setTerminal(!!data.terminal);
      } catch (e) {
        toast.show({ type: 'error', message: e.message || 'Error' });
      } finally {
        setBusy(false);
      }
    },
    [toast],
  );

  const start = useCallback(() => {
    setMsgs([]);
    setTerminal(false);
    phoneRef.current = '5700' + Math.floor(1000000 + Math.random() * 8999999).toString();
    send({ text: 'Hola', reset: true });
  }, [send]);

  useEffect(() => {
    start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgs]);

  const pick = (o) => {
    if (busy || terminal) return;
    push({ from: 'user', text: o.label });
    send({ optionId: o.id });
  };
  const sendText = () => {
    const t = input.trim();
    if (!t || busy || terminal) return;
    push({ from: 'user', text: t });
    setInput('');
    send({ text: t });
  };

  const lastBot = [...msgs].reverse().find((m) => m.from === 'bot');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex h-[85vh] w-full max-w-md flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-emerald-600 px-4 py-3 text-white">
          <div className="flex items-center gap-2">
            <ChatBubbleLeftRightIcon className="h-5 w-5" />
            <div>
              <div className="text-sm font-semibold">Simulador del bot</div>
              <div className="text-[11px] text-emerald-100">Prueba sin WhatsApp</div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={start} title="Reiniciar" className="rounded-full p-1.5 hover:bg-white/20">
              <ArrowPathIcon className="h-5 w-5" />
            </button>
            <button onClick={onClose} className="rounded-full p-1.5 hover:bg-white/20">
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex-1 space-y-2 overflow-y-auto bg-[#e5ddd5] p-3"
          style={{ backgroundImage: 'none' }}
        >
          {msgs.map((m, i) => (
            <Bubble
              key={i}
              direction={m.from === 'bot' ? 'OUT' : 'IN'}
              text={m.text}
            />
          ))}
          {busy ? (
            <div className="flex justify-end">
              <div className="rounded-2xl rounded-br-sm bg-emerald-600 px-3 py-2 text-sm text-white opacity-70">
                escribiendo…
              </div>
            </div>
          ) : null}
        </div>

        {/* Opciones del último mensaje del bot */}
        {!terminal && lastBot?.options?.length ? (
          <div className="flex flex-wrap gap-2 border-t bg-gray-50 px-3 py-2">
            {lastBot.options.map((o) => (
              <button
                key={o.id}
                onClick={() => pick(o)}
                disabled={busy}
                className="rounded-full border border-emerald-500 bg-white px-3 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
              >
                {o.label}
              </button>
            ))}
          </div>
        ) : null}

        {terminal ? (
          <div className="border-t bg-gray-50 px-3 py-3 text-center text-xs text-gray-500">
            Conversación finalizada ·{' '}
            <button onClick={start} className="font-medium text-emerald-600 hover:underline">
              reiniciar
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 border-t bg-white px-3 py-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendText()}
              placeholder="Escribe como el cliente…"
              disabled={busy}
              className="flex-1 rounded-full border border-gray-300 px-4 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
            <button
              onClick={sendText}
              disabled={busy || !input.trim()}
              className="rounded-full bg-emerald-600 p-2 text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <PaperAirplaneIcon className="h-5 w-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Página principal.
// ─────────────────────────────────────────────────────────────
export default function PlatformLeadsPage() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ status: '', vertical: '', escalated: '', archived: '', q: '' });
  const [detailId, setDetailId] = useState(null);
  const [showSim, setShowSim] = useState(false);
  const pageSize = 20;

  // Solo la PRIMERA carga muestra "Cargando…". Los refrescos posteriores (cambio
  // de filtro/página y el sondeo en vivo) son SILENCIOSOS: la tabla se actualiza
  // sola, sin parpadeo, igual que la del inventario.
  const initialLoad = useRef(true);

  const load = useCallback(async () => {
    const first = initialLoad.current;
    if (first) setLoading(true);
    try {
      const res = await listPlatformLeads({ ...filters, page, pageSize });
      setRows(res.data || []);
      setTotal(res.total || 0);
    } catch (e) {
      // Un fallo del sondeo en segundo plano no debe molestar: solo avisamos en la
      // carga inicial. Los refrescos en vivo que fallen se reintentan al siguiente.
      if (first) {
        toast.show({ type: 'error', message: e.message || 'Error al cargar' });
      }
    } finally {
      initialLoad.current = false;
      setLoading(false);
    }
  }, [filters, page, toast]);

  useEffect(() => {
    const t = setTimeout(load, 250);
    return () => clearTimeout(t);
  }, [load]);

  // Tiempo real SILENCIOSO: trae los prospectos nuevos solos cada 5s mientras la
  // pestaña está visible, sin parpadeo (igual que la ficha del prospecto). Se pausa
  // si la persona está escribiendo en un filtro (para no competir con el debounce)
  // y cuando la pestaña queda oculta; al volver el foco refresca de inmediato.
  const loadRef = useRef(load);
  loadRef.current = load;
  useEffect(() => {
    const isTyping = () => {
      const el = typeof document !== 'undefined' ? document.activeElement : null;
      const tag = el?.tagName;
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        !!el?.isContentEditable
      );
    };
    const refreshNow = () => {
      if (document.visibilityState !== 'visible' || isTyping()) return;
      loadRef.current?.();
    };
    const t = setInterval(refreshNow, 5000);
    window.addEventListener('focus', refreshNow);
    document.addEventListener('visibilitychange', refreshNow);
    return () => {
      clearInterval(t);
      window.removeEventListener('focus', refreshNow);
      document.removeEventListener('visibilitychange', refreshNow);
    };
  }, []);

  const setF = (k) => (e) => {
    setPage(1);
    setFilters((f) => ({ ...f, [k]: e.target.value }));
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <RoleGuard allowedRoles={['SUPER_PLATFORM_ADMIN']}>
      <div className="mx-auto max-w-6xl">
        {/* Encabezado */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
              <UserPlusIcon className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Prospectos</h1>
              <p className="text-sm text-gray-500">
                Interesados en adquirir Pegazo que llegan por el bot de WhatsApp.
              </p>
            </div>
          </div>
          <Button onClick={() => setShowSim(true)}>
            <ChatBubbleLeftRightIcon className="mr-1.5 inline h-4 w-4" />
            Probar bot
          </Button>
        </div>

        {/* Filtros */}
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative">
            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
            <input
              value={filters.q}
              onChange={setF('q')}
              placeholder="Buscar nombre, teléfono, negocio…"
              className="w-64 rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>
          <select value={filters.status} onChange={setF('status')} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none">
            <option value="">Todos los estados</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>{STATUS_META[s].label}</option>
            ))}
          </select>
          <input
            value={filters.vertical}
            onChange={setF('vertical')}
            placeholder="Vertical"
            className="w-36 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
          />
          <select value={filters.escalated} onChange={setF('escalated')} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none">
            <option value="">Escalado: todos</option>
            <option value="true">Solo escalados</option>
            <option value="false">Sin escalar</option>
          </select>
          <select value={filters.archived} onChange={setF('archived')} className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none">
            <option value="">Activos</option>
            <option value="true">Archivados</option>
            <option value="all">Todos</option>
          </select>
        </div>

        {/* Tabla */}
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-4 py-3">Prospecto</th>
                <th className="px-4 py-3">Negocio</th>
                <th className="px-4 py-3">Ciudad</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3">Actualizado</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">Cargando…</td></tr>
              ) : rows.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-gray-400">Aún no hay prospectos.</td></tr>
              ) : (
                rows.map((r) => (
                  <tr key={r.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900">{r.name || 'Sin nombre'}</div>
                      <div className="text-xs text-gray-500">+{r.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-gray-800">{r.businessTypeLabel || '—'}</div>
                      {r.vertical ? (
                        <div className="text-xs text-gray-400">{r.vertical}</div>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-gray-700">{r.city || '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <StatusChip status={r.status} />
                        {r.escalated ? (
                          <ExclamationTriangleIcon className="h-4 w-4 text-amber-500" title={r.escalationReason || 'Escalado'} />
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">{fmtDate(r.updatedAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => setDetailId(r.id)}
                        className="rounded-lg border border-gray-300 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Ver
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        {total > pageSize ? (
          <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
            <span>{total} prospectos</span>
            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-gray-300 px-3 py-1 disabled:opacity-40"
              >
                Anterior
              </button>
              <span>{page} / {totalPages}</span>
              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-gray-300 px-3 py-1 disabled:opacity-40"
              >
                Siguiente
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {detailId ? (
        <LeadDetail
          id={detailId}
          onClose={() => setDetailId(null)}
          onSaved={() => {
            // Refresca la lista de fondo pero mantiene el modal abierto para
            // seguir la conversación en tiempo real.
            load();
          }}
        />
      ) : null}
      {showSim ? <Simulator onClose={() => setShowSim(false)} /> : null}
    </RoleGuard>
  );
}
