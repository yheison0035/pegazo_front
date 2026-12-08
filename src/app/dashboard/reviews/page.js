'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  StarIcon as StarSolid,
  CheckBadgeIcon,
} from '@heroicons/react/24/solid';
import {
  CheckIcon,
  XMarkIcon,
  TrashIcon,
  ChatBubbleLeftRightIcon,
} from '@heroicons/react/24/outline';
import RoleGuard from '@/auth/roleGuard';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import Pagination from '@/components/dashboard/tables/segments/pagination';
import { Roles } from '@/config/roles';
import useStoreReviews from '@/lib/api/hooks/useStoreReviews';
import { formatDateTime } from '@/lib/api/utils/utils';

const TABS = [
  { key: 'PENDIENTE', label: 'Pendientes' },
  { key: 'APROBADA', label: 'Aprobadas' },
  { key: 'RECHAZADA', label: 'Rechazadas' },
  { key: 'TODAS', label: 'Todas' },
];

const PAGE_SIZE = 20;

function Stars({ value = 0 }) {
  return (
    <span className="inline-flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <StarSolid
          key={n}
          className={`h-4 w-4 ${n <= value ? 'text-amber-400' : 'text-gray-200'}`}
        />
      ))}
    </span>
  );
}

function ReviewCard({ review, onApprove, onReject, onReply, onDelete }) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState(review.reply || '');
  const [savingReply, setSavingReply] = useState(false);

  const submitReply = async () => {
    setSavingReply(true);
    try {
      await onReply(review.id, replyText);
      setReplyOpen(false);
    } finally {
      setSavingReply(false);
    }
  };

  const badge =
    review.status === 'APROBADA'
      ? 'bg-green-100 text-green-700'
      : review.status === 'RECHAZADA'
        ? 'bg-red-100 text-red-700'
        : 'bg-amber-100 text-amber-700';

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Stars value={review.rating} />
        <span className="text-sm font-semibold text-gray-800">
          {review.authorName}
        </span>
        {review.verifiedPurchase && (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[11px] font-semibold text-green-700">
            <CheckBadgeIcon className="h-3.5 w-3.5" />
            Compra verificada
          </span>
        )}
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${badge}`}>
          {review.status}
        </span>
        <span className="ml-auto text-xs text-gray-400">
          {formatDateTime(review.createdAt)}
        </span>
      </div>

      <p className="mt-2 text-xs font-medium text-gray-500">
        {review.inventory?.name || `Producto #${review.inventoryId}`}
      </p>
      {review.title && (
        <p className="mt-1 text-sm font-semibold text-gray-800">{review.title}</p>
      )}
      <p className="mt-1 text-sm leading-relaxed text-gray-600">{review.comment}</p>

      {review.images?.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {review.images.map((url, i) => (
            <a
              key={`${url}-${i}`}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="h-16 w-16 overflow-hidden rounded-lg border border-gray-200"
            >
              <img
                src={url}
                alt="Evidencia de la reseña"
                className="h-full w-full object-cover"
              />
            </a>
          ))}
        </div>
      )}

      {review.reply && !replyOpen && (
        <div className="mt-3 rounded-lg border-l-2 border-orange-300 bg-orange-50/60 px-3 py-2">
          <p className="text-xs font-semibold text-gray-700">Tu respuesta</p>
          <p className="mt-0.5 text-sm text-gray-600">{review.reply}</p>
        </div>
      )}

      {replyOpen && (
        <div className="mt-3">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            rows={2}
            maxLength={1500}
            placeholder="Escribe una respuesta pública…"
            className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm focus:border-orange-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
          <div className="mt-2 flex gap-2">
            <Button onClick={submitReply} disabled={savingReply}>
              {savingReply ? 'Guardando…' : 'Guardar respuesta'}
            </Button>
            <button
              onClick={() => setReplyOpen(false)}
              className="text-sm font-medium text-gray-400 hover:underline"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-2 border-t border-gray-100 pt-3">
        {review.status !== 'APROBADA' && (
          <button
            onClick={() => onApprove(review.id)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-green-700"
          >
            <CheckIcon className="h-4 w-4" />
            Aprobar
          </button>
        )}
        {review.status !== 'RECHAZADA' && (
          <button
            onClick={() => onReject(review.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
          >
            <XMarkIcon className="h-4 w-4" />
            Rechazar
          </button>
        )}
        <button
          onClick={() => {
            setReplyText(review.reply || '');
            setReplyOpen((o) => !o);
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
        >
          <ChatBubbleLeftRightIcon className="h-4 w-4" />
          {review.reply ? 'Editar respuesta' : 'Responder'}
        </button>
        <button
          onClick={() => onDelete(review.id)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-500 transition hover:bg-red-50"
        >
          <TrashIcon className="h-4 w-4" />
          Eliminar
        </button>
      </div>
    </div>
  );
}

export default function ReviewsPage() {
  const { list, summary, setStatus, reply, remove, loading } = useStoreReviews();
  const [tab, setTab] = useState('PENDIENTE');
  const [data, setData] = useState({ items: [], total: 0 });
  const [counts, setCounts] = useState({ PENDIENTE: 0, APROBADA: 0, RECHAZADA: 0 });
  const [page, setPage] = useState(1);

  const refreshCounts = useCallback(async () => {
    try {
      setCounts(await summary());
    } catch {
      /* no-op */
    }
  }, [summary]);

  const load = useCallback(
    async (p = 1, status = tab) => {
      try {
        const res = await list({ status, page: p, pageSize: PAGE_SIZE });
        setData(res);
        setPage(p);
      } catch {
        /* el hook ya setea error */
      }
    },
    [list, tab],
  );

  useEffect(() => {
    load(1, tab);
    refreshCounts();
  }, [load, tab, refreshCounts]);

  const act = async (fn, ...args) => {
    await fn(...args);
    await load(page, tab);
    await refreshCounts();
  };

  const onDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta reseña? No se puede deshacer.')) return;
    await act(remove, id);
  };

  const totalPages = Math.max(1, Math.ceil((data.total || 0) / PAGE_SIZE));

  return (
    <RoleGuard allowedRoles={[Roles.SUPER_ADMIN, Roles.ADMIN]}>
      <div className="mx-auto max-w-4xl px-4 py-6">
        <h1 className="text-2xl font-bold text-gray-800">Reseñas de la tienda</h1>
        <p className="mt-1 text-sm text-gray-500">
          Modera las opiniones de tus clientes. Solo las <b>aprobadas</b> se ven en
          la tienda y suman a la calificación con estrellas de Google.
        </p>

        {/* Pestañas */}
        <div className="mt-5 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
                tab === t.key
                  ? 'bg-orange-500 text-white'
                  : 'border border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}
            >
              {t.label}
              {t.key !== 'TODAS' && counts[t.key] > 0 && (
                <span
                  className={`ml-1.5 rounded-full px-1.5 text-xs ${
                    tab === t.key ? 'bg-white/25' : 'bg-gray-100'
                  }`}
                >
                  {counts[t.key]}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Lista */}
        <div className="mt-5 space-y-3">
          {loading ? (
            <p className="py-10 text-center text-sm text-gray-400">Cargando…</p>
          ) : data.items.length === 0 ? (
            <EmptyState
              title="Sin reseñas"
              subtitle="Cuando tus clientes opinen, aparecerán aquí para que las revises."
            />
          ) : (
            data.items.map((r) => (
              <ReviewCard
                key={r.id}
                review={r}
                onApprove={(id) => act(setStatus, id, 'APROBADA')}
                onReject={(id) => act(setStatus, id, 'RECHAZADA')}
                onReply={(id, text) => reply(id, text)}
                onDelete={onDelete}
              />
            ))
          )}
        </div>

        {totalPages > 1 && (
          <div className="mt-5">
            <Pagination
              page={page}
              totalPages={totalPages}
              setPage={(p) => load(p, tab)}
            />
          </div>
        )}
      </div>
    </RoleGuard>
  );
}
