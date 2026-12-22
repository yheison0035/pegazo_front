'use client';

import { useCallback, useEffect, useState } from 'react';
import useLiveRefresh from '@/hooks/useLiveRefresh';
import {
  InboxArrowDownIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  PencilSquareIcon,
  TrashIcon,
  XMarkIcon,
  PhoneIcon,
  UserIcon,
  HomeModernIcon,
} from '@heroicons/react/24/outline';
import Button from '@/components/ui/Button';
import EmptyState from '@/components/ui/EmptyState';
import LoadingOverlay from '@/components/ui/LoadingOverlay';
import { useAuth } from '@/context/authContext';
import { useToast } from '@/context/toastContext';
import { useConfirm } from '@/context/confirmContext';
import { formatCOP } from '@/lib/api/utils/utils';
import {
  getLeadsBoard,
  createLead,
  updateLead,
  deleteLead,
  setLeadStage,
} from '@/lib/api/routes/leads';
import { getProperties } from '@/lib/api/routes/properties';
import { getUsers } from '@/lib/api/routes/users';
import {
  LEAD_STAGES,
  LEAD_STAGE_STYLES,
  LEAD_INTERESTS,
  PROPERTY_KINDS,
  leadInterestLabel,
  kindLabel,
  INMO_WRITE_ROLES,
  INMO_DELETE_ROLES,
} from '@/lib/inmobiliaria';

const EMPTY_FORM = {
  name: '',
  phone: '',
  email: '',
  stage: 'NUEVO',
  interest: 'COMPRA',
  source: '',
  budgetMin: '',
  budgetMax: '',
  desiredKind: '',
  desiredCity: '',
  desiredZone: '',
  bedroomsMin: '',
  notes: '',
  propertyId: '',
  agentId: '',
};

// Rango de presupuesto legible.
function budgetText(lead) {
  const min = lead.budgetMin != null ? formatCOP(lead.budgetMin) : null;
  const max = lead.budgetMax != null ? formatCOP(lead.budgetMax) : null;
  if (min && max) return `${min} – ${max}`;
  if (min) return `Desde ${min}`;
  if (max) return `Hasta ${max}`;
  return null;
}

// Qué busca el prospecto (tipo + zona/ciudad + habitaciones).
function seekingText(lead) {
  const parts = [];
  if (lead.desiredKind) parts.push(kindLabel(lead.desiredKind));
  if (lead.desiredZone) parts.push(lead.desiredZone);
  else if (lead.desiredCity) parts.push(lead.desiredCity);
  if (lead.bedroomsMin) parts.push(`${lead.bedroomsMin}+ hab.`);
  return parts.join(' · ') || null;
}

export default function LeadsPage() {
  const { usuario } = useAuth();
  const role = usuario?.role;
  const canWrite = INMO_WRITE_ROLES.includes(role);
  const canDelete = INMO_DELETE_ROLES.includes(role);
  const { show } = useToast();
  const confirm = useConfirm();

  const [loading, setLoading] = useState(true);
  const [board, setBoard] = useState({});
  const [agents, setAgents] = useState([]);
  const [properties, setProperties] = useState([]);

  // Filtros
  const [q, setQ] = useState('');
  const [interest, setInterest] = useState('');
  const [agentId, setAgentId] = useState('');

  // Modal
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (q.trim()) params.q = q.trim();
      if (interest) params.interest = interest;
      if (agentId) params.agentId = agentId;
      const res = await getLeadsBoard(params);
      setBoard(res?.data && !Array.isArray(res.data) ? res.data : {});
    } catch {
      setBoard({});
    } finally {
      setLoading(false);
    }
  }, [q, interest, agentId]);

  useEffect(() => {
    const t = setTimeout(load, q ? 300 : 0);
    return () => clearTimeout(t);
  }, [load, q]);
  // Tiempo real por SSE: el backend avisa cuando entra/cambia un lead.
  useLiveRefresh(load);

  // Catálogos para los selectores del formulario.
  useEffect(() => {
    (async () => {
      try {
        const [u, p] = await Promise.all([
          getUsers({ limit: 200 }),
          getProperties({ limit: 200 }),
        ]);
        setAgents(Array.isArray(u?.data) ? u.data : []);
        setProperties(Array.isArray(p?.data) ? p.data : []);
      } catch {
        setAgents([]);
        setProperties([]);
      }
    })();
  }, []);

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (lead) => {
    setEditing(lead);
    setForm({
      name: lead.name || '',
      phone: lead.phone || '',
      email: lead.email || '',
      stage: lead.stage || 'NUEVO',
      interest: lead.interest || 'COMPRA',
      source: lead.source || '',
      budgetMin: lead.budgetMin ?? '',
      budgetMax: lead.budgetMax ?? '',
      desiredKind: lead.desiredKind || '',
      desiredCity: lead.desiredCity || '',
      desiredZone: lead.desiredZone || '',
      bedroomsMin: lead.bedroomsMin ?? '',
      notes: lead.notes || '',
      propertyId: lead.property?.id ? String(lead.property.id) : '',
      agentId: lead.agent?.id ? String(lead.agent.id) : '',
    });
    setOpen(true);
  };

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const buildDto = () => {
    const num = (v) => (v === '' || v == null ? undefined : Number(v));
    return {
      name: form.name.trim(),
      phone: form.phone.trim() || undefined,
      email: form.email.trim() || undefined,
      stage: form.stage,
      interest: form.interest,
      source: form.source.trim() || undefined,
      budgetMin: num(form.budgetMin),
      budgetMax: num(form.budgetMax),
      desiredKind: form.desiredKind || undefined,
      desiredCity: form.desiredCity.trim() || undefined,
      desiredZone: form.desiredZone.trim() || undefined,
      bedroomsMin: num(form.bedroomsMin),
      notes: form.notes.trim() || undefined,
      propertyId: form.propertyId ? Number(form.propertyId) : undefined,
      agentId: form.agentId ? Number(form.agentId) : undefined,
    };
  };

  const save = async () => {
    if (!form.name.trim()) {
      show({ type: 'error', message: 'El nombre es obligatorio.' });
      return;
    }
    setSaving(true);
    try {
      const dto = buildDto();
      if (editing) await updateLead(editing.id, dto);
      else await createLead(dto);
      show({
        type: 'success',
        message: editing ? 'Prospecto actualizado.' : 'Prospecto creado.',
      });
      setOpen(false);
      await load();
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudo guardar.' });
    } finally {
      setSaving(false);
    }
  };

  const changeStage = async (lead, stage) => {
    if (stage === lead.stage) return;
    try {
      await setLeadStage(lead.id, stage);
      await load();
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudo mover.' });
    }
  };

  const remove = async (lead) => {
    const ok = await confirm({
      title: 'Eliminar prospecto',
      message: `¿Eliminar a "${lead.name}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
    });
    if (!ok) return;
    try {
      await deleteLead(lead.id);
      show({ type: 'success', message: 'Prospecto eliminado.' });
      await load();
    } catch (err) {
      show({ type: 'error', message: err?.message || 'No se pudo eliminar.' });
    }
  };

  const totalLeads = LEAD_STAGES.reduce(
    (acc, s) => acc + (board[s.id]?.length || 0),
    0,
  );

  return (
    <div className="w-full p-2 sm:p-4">
      {loading && <LoadingOverlay />}

      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold text-gray-800">
            <InboxArrowDownIcon className="h-7 w-7 text-indigo-500" /> Prospectos
          </h1>
          <p className="text-sm text-gray-500">
            Embudo comercial: del primer contacto al cierre.
          </p>
        </div>
        {canWrite && (
          <Button variant="primary" icon={PlusIcon} onClick={openNew}>
            Nuevo prospecto
          </Button>
        )}
      </div>

      {/* Filtros */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, teléfono o correo"
            className="w-72 rounded-xl border border-gray-200 py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <select
          value={interest}
          onChange={(e) => setInterest(e.target.value)}
          className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
          aria-label="Interés"
        >
          <option value="">Todos los intereses</option>
          {LEAD_INTERESTS.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
        {agents.length > 0 && (
          <select
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
            aria-label="Asesor"
          >
            <option value="">Todos los asesores</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        )}
        <span className="ml-auto text-xs text-gray-500">
          {totalLeads} prospecto(s)
        </span>
      </div>

      {/* Tablero kanban */}
      {!loading && totalLeads === 0 ? (
        <EmptyState
          icon={InboxArrowDownIcon}
          title="No hay prospectos con estos filtros"
          subtitle={canWrite ? 'Crea el primero con “Nuevo prospecto”.' : undefined}
        />
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-3">
          {LEAD_STAGES.map((stage) => {
            const list = board[stage.id] || [];
            return (
              <div
                key={stage.id}
                className="flex w-72 flex-none flex-col rounded-2xl border border-gray-100 bg-gray-50/60"
              >
                <div className="flex items-center justify-between gap-2 px-3 py-2.5">
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${LEAD_STAGE_STYLES[stage.id] || ''}`}
                  >
                    {stage.name}
                  </span>
                  <span className="text-xs font-semibold text-gray-400">
                    {list.length}
                  </span>
                </div>

                <div className="flex flex-col gap-2 px-2 pb-2">
                  {list.map((lead) => (
                    <div
                      key={lead.id}
                      className="rounded-xl border border-gray-100 bg-white p-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-gray-800">
                          {lead.name}
                        </p>
                        <span className="inline-flex flex-none items-center rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
                          {leadInterestLabel(lead.interest)}
                        </span>
                      </div>

                      {lead.phone && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                          <PhoneIcon className="h-3.5 w-3.5" /> {lead.phone}
                        </p>
                      )}
                      {budgetText(lead) && (
                        <p className="mt-1 text-xs font-medium text-gray-700">
                          {budgetText(lead)}
                        </p>
                      )}
                      {seekingText(lead) && (
                        <p className="mt-0.5 text-xs text-gray-500">
                          {seekingText(lead)}
                        </p>
                      )}
                      {lead.property && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-indigo-600">
                          <HomeModernIcon className="h-3.5 w-3.5" />
                          {lead.property.code ? `${lead.property.code} · ` : ''}
                          {lead.property.title}
                        </p>
                      )}
                      {lead.agent && (
                        <p className="mt-1 flex items-center gap-1 text-xs text-gray-400">
                          <UserIcon className="h-3.5 w-3.5" /> {lead.agent.name}
                        </p>
                      )}

                      <div className="mt-2 flex items-center gap-1.5 border-t border-gray-100 pt-2">
                        {canWrite && (
                          <select
                            value={lead.stage}
                            onChange={(e) => changeStage(lead, e.target.value)}
                            className="min-w-0 flex-1 rounded-lg border border-gray-200 px-2 py-1 text-xs text-gray-600 focus:outline-none focus:ring-1 focus:ring-indigo-400"
                            aria-label="Mover de etapa"
                          >
                            {LEAD_STAGES.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                        )}
                        {canWrite && (
                          <button
                            onClick={() => openEdit(lead)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-indigo-600"
                            aria-label="Editar"
                          >
                            <PencilSquareIcon className="h-4 w-4" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => remove(lead)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-rose-50 hover:text-rose-600"
                            aria-label="Eliminar"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}

                  {list.length === 0 && (
                    <p className="px-2 py-6 text-center text-xs text-gray-400">
                      Sin prospectos
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal crear/editar */}
      {open && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4"
          onClick={() => !saving && setOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">
                {editing ? 'Editar prospecto' : 'Nuevo prospecto'}
              </h2>
              <button
                onClick={() => !saving && setOpen(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"
                aria-label="Cerrar"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Nombre *" className="sm:col-span-2">
                <input
                  value={form.name}
                  onChange={(e) => setField('name', e.target.value)}
                  className={inputCls}
                  placeholder="Nombre del prospecto"
                />
              </Field>
              <Field label="Teléfono">
                <input
                  value={form.phone}
                  onChange={(e) => setField('phone', e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Correo">
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setField('email', e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Etapa">
                <select
                  value={form.stage}
                  onChange={(e) => setField('stage', e.target.value)}
                  className={inputCls}
                >
                  {LEAD_STAGES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Interés">
                <select
                  value={form.interest}
                  onChange={(e) => setField('interest', e.target.value)}
                  className={inputCls}
                >
                  {LEAD_INTERESTS.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Presupuesto mínimo">
                <input
                  type="number"
                  value={form.budgetMin}
                  onChange={(e) => setField('budgetMin', e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Presupuesto máximo">
                <input
                  type="number"
                  value={form.budgetMax}
                  onChange={(e) => setField('budgetMax', e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Tipo buscado">
                <select
                  value={form.desiredKind}
                  onChange={(e) => setField('desiredKind', e.target.value)}
                  className={inputCls}
                >
                  <option value="">Cualquiera</option>
                  {PROPERTY_KINDS.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Habitaciones (mín.)">
                <input
                  type="number"
                  value={form.bedroomsMin}
                  onChange={(e) => setField('bedroomsMin', e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Ciudad">
                <input
                  value={form.desiredCity}
                  onChange={(e) => setField('desiredCity', e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Zona / barrio">
                <input
                  value={form.desiredZone}
                  onChange={(e) => setField('desiredZone', e.target.value)}
                  className={inputCls}
                />
              </Field>
              <Field label="Origen">
                <input
                  value={form.source}
                  onChange={(e) => setField('source', e.target.value)}
                  className={inputCls}
                  placeholder="Referido, Facebook, portal…"
                />
              </Field>
              <Field label="Asesor">
                <select
                  value={form.agentId}
                  onChange={(e) => setField('agentId', e.target.value)}
                  className={inputCls}
                >
                  <option value="">Sin asignar</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Inmueble de interés" className="sm:col-span-2">
                <select
                  value={form.propertyId}
                  onChange={(e) => setField('propertyId', e.target.value)}
                  className={inputCls}
                >
                  <option value="">Ninguno</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.code ? `${p.code} · ` : ''}
                      {p.title}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Notas" className="sm:col-span-2">
                <textarea
                  value={form.notes}
                  onChange={(e) => setField('notes', e.target.value)}
                  rows={3}
                  className={inputCls}
                />
              </Field>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => setOpen(false)}
                disabled={saving}
              >
                Cancelar
              </Button>
              <Button variant="primary" onClick={save} loading={saving}>
                {editing ? 'Guardar cambios' : 'Crear prospecto'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const inputCls =
  'w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800 focus:border-indigo-400 focus:outline-none focus:ring-1 focus:ring-indigo-400';

function Field({ label, children, className = '' }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[11px] font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </span>
      {children}
    </label>
  );
}
