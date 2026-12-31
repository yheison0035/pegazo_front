'use client';

import Link from 'next/link';
import { useAuth } from '@/context/authContext';
import { stockLabel } from '@/lib/pos/weight';
import { canSeeOldPrice } from '@/hooks/inventory.permissions';
import { getProductFields } from '@/config/verticalProfiles';
import StatusBadge from '@/components/ui/StatusBadge';
import Actions from './actions';
import InventoryNameCell from './contentData/inventoryNameCell';
import InventoryOnlineStockCell from './contentData/inventoryOnlineStockCell';
import InventoryPriceCell from './contentData/inventoryPriceCell';
import InventorySelectCell from './contentData/inventorySelectCell';
import DriveUploadButton from '@/components/dashboard/inventory/driveUploadButton';
import WhatsappLink from './contentData/whatsappLink';
import { getBrands } from '@/lib/api/routes/brands';
import { getCategories } from '@/lib/api/routes/categories';
import ConfirmClientButton from '@/components/appointments/ConfirmClientButton';
import { roleLabel } from '@/config/roleLabels';
import { customerWhatsappMessage } from '@/lib/loyaltyMessage';
import {
  formatCOP,
  formatDateTime,
  formatDateOnly,
} from '@/lib/api/utils/utils';
import { firstImageUrl } from '@/lib/inventory/media';

// Vista de TARJETAS para móvil (reemplaza la tabla en inventario/categorías/
// marcas, donde apilar todas las columnas se vuelve confuso). Muestra solo lo
// esencial + acciones grandes. En escritorio no se usa (la tabla sigue igual).
export default function MobileCards({
  view,
  paginatedData = [],
  rol,
  setSelected,
  setSelectedVariants,
  onBarcode,
  handleDeleteClick,
  handleToggleStatus,
  setPrinterInvoice,
  onSendInvoice,
  setShowModalChangeAdvisor,
  onEditImages,
  onEditAvatar,
  onRename,
  onOnlineStock,
  onQuickEdit,
}) {
  const auth = useAuth();
  const usuario = auth?.usuario;
  const pf = getProductFields(
    usuario?.company?.type,
    usuario?.company?.typeProductFields,
  );
  const hasOnlineStore = !!(
    usuario?.company?.websiteEnabled && usuario?.company?.domain
  );
  const showOldPrice = canSeeOldPrice(usuario) && pf.oldPrice && hasOnlineStore;
  const hasDriveContent = !!usuario?.company?.driveParentFolderId;

  const renderActions = (info) => (
    <Actions
      isLocked={false}
      rol={rol}
      info={info}
      view={view}
      setSelected={setSelected}
      setSelectedVariants={setSelectedVariants}
      onBarcode={onBarcode}
      setPrinterInvoice={setPrinterInvoice}
      onSendInvoice={onSendInvoice}
      handleDelete={() =>
        handleDeleteClick(info.id, info.name || info.code || info.concept)
      }
      handleToggle={() => handleToggleStatus?.(info)}
      setShowModalChangeAdvisor={setShowModalChangeAdvisor}
    />
  );

  return (
    <div className="space-y-2.5 p-2">
      {paginatedData.map((info) => {
        if (view === 'inventory') {
          const s = Number(info.stock) || 0;
          const min = Number(info.minStock) || 0;
          const low = min > 0 ? s <= min : s <= 3;
          return (
            <div
              key={info.id}
              className="rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              {/* Encabezado: imagen + nombre + estado */}
              <div className="flex gap-3 p-3">
                <button
                  type="button"
                  onClick={() => onEditImages?.(info)}
                  title="Cambiar / ordenar imágenes"
                  className="h-16 w-16 flex-none overflow-hidden rounded-xl border border-gray-100 bg-gray-50"
                >
                  <img
                    src={firstImageUrl(info?.images) || '/images/no-image.png'}
                    alt={info.name}
                    className="h-full w-full object-contain"
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-gray-800">
                    <InventoryNameCell info={info} onRenamed={onRename} />
                  </div>
                  <div className="mt-1">
                    <StatusBadge status={info.status} />
                  </div>
                </div>
              </div>

              {/* Datos clave en 2 columnas — editables con un toque (sin entrar
                  al producto). La cantidad (stock) es solo lectura. */}
              <div className="grid grid-cols-2 gap-px border-t border-gray-100 bg-gray-100 text-sm">
                <GridField label="Marca">
                  <InventorySelectCell
                    info={info}
                    field="brandId"
                    relKey="brand"
                    loader={getBrands}
                    onChanged={onQuickEdit}
                    tapToEdit
                  />
                </GridField>
                <GridField label="Categoría">
                  <InventorySelectCell
                    info={info}
                    field="categoryId"
                    relKey="category"
                    loader={getCategories}
                    onChanged={onQuickEdit}
                    tapToEdit
                  />
                </GridField>
                <GridField label="Cantidad">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      low ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'
                    }`}
                  >
                    {stockLabel(info.stock, info.unit)}
                  </span>
                </GridField>
                <GridField label={hasOnlineStore ? 'Precio físico' : 'Precio'}>
                  <InventoryPriceCell
                    info={info}
                    field="salePrice"
                    onChanged={onQuickEdit}
                    tapToEdit
                  />
                </GridField>
                {hasOnlineStore && (
                  <GridField label="Precio online">
                    <InventoryPriceCell
                      info={info}
                      field="onlinePrice"
                      allowEmpty
                      emptyLabel="Usa físico"
                      onChanged={onQuickEdit}
                      tapToEdit
                    />
                  </GridField>
                )}
                {showOldPrice && (
                  <GridField label="Precio anterior">
                    <InventoryPriceCell
                      info={info}
                      field="oldPrice"
                      allowEmpty
                      onChanged={onQuickEdit}
                      tapToEdit
                    />
                  </GridField>
                )}
                {hasOnlineStore && (
                  <GridField label="Tienda online">
                    <InventoryOnlineStockCell
                      info={info}
                      onChanged={onOnlineStock}
                      tapToEdit
                    />
                  </GridField>
                )}
              </div>

              {/* Drive: subir fotos/videos (grande, fácil en el celular) */}
              {hasDriveContent && (
                <div className="border-t border-gray-100 p-3">
                  {info.driveFolderUrl ? (
                    <DriveUploadButton
                      url={info.driveFolderUrl}
                      hasFiles={!!info.driveHasFiles}
                    />
                  ) : (
                    <span className="text-xs text-gray-400">
                      Sin carpeta de Drive
                    </span>
                  )}
                </div>
              )}

              {/* Acciones */}
              <div className="flex items-center justify-end gap-1 rounded-b-2xl border-t border-gray-100 bg-gray-50/60 px-2 py-2">
                {renderActions(info)}
              </div>
            </div>
          );
        }

        if (view === 'customers') {
          const realDoc = info.document !== '222222222222';
          const rows = [
            [
              'Documento',
              info.document
                ? `${info.type_document ? info.type_document + ' ' : ''}${info.document}`
                : '',
            ],
            ['Correo', info.email],
            ['Ciudad', info.city],
            ['Local', info.local?.name],
          ];
          return (
            <div
              key={info.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 p-3">
                <Link
                  href={`/dashboard/customers/${info.id}`}
                  className="min-w-0 truncate text-sm font-semibold text-orange-600 hover:underline"
                >
                  {info.name || '---'}
                </Link>
                <div className="flex flex-none flex-col items-end gap-1">
                  <StatusBadge status={info.status} />
                </div>
              </div>
              <div className="divide-y divide-gray-100 border-t border-gray-100 text-sm">
                {rows
                  .filter(([, v]) => v)
                  .map(([label, value]) => (
                    <Fact key={label} label={label}>
                      {value}
                    </Fact>
                  ))}
                <Fact label="Teléfono">
                  {info.phone ? (
                    <WhatsappLink
                      phone={info.phone}
                      message={
                        realDoc ? customerWhatsappMessage(info) : undefined
                      }
                    />
                  ) : (
                    '—'
                  )}
                </Fact>
              </div>
              <div className="flex items-center justify-end gap-1 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
                {renderActions(info)}
              </div>
            </div>
          );
        }

        if (view === 'delivered_sales') {
          const custReal = info.customer?.document !== '222222222222';
          return (
            <div
              key={info.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {info.code || 'Venta'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {formatDateTime(info.saleDate) || ''}
                  </p>
                </div>
                <div className="flex flex-none flex-col items-end gap-1">
                  <span className="text-base font-bold text-gray-900">
                    {formatCOP(info.totalAmount)}
                  </span>
                  <StatusBadge status={info.paymentStatus} />
                </div>
              </div>
              <div className="divide-y divide-gray-100 border-t border-gray-100 text-sm">
                <Fact label="Cliente">
                  <span className="flex flex-col items-end">
                    {info.customer?.id && custReal ? (
                      <Link
                        href={`/dashboard/customers/${info.customer.id}`}
                        className="font-medium text-orange-600 hover:underline"
                      >
                        {info.customer?.name || '---'}
                      </Link>
                    ) : (
                      <span>{info.customer?.name || '---'}</span>
                    )}
                    {custReal && info.customer?.phone && (
                      <WhatsappLink
                        phone={info.customer.phone}
                        message={customerWhatsappMessage(info.customer)}
                        className="text-xs"
                      />
                    )}
                  </span>
                </Fact>
                <Fact label="Pago">{info.paymentMethod || '—'}</Fact>
                {info.local?.name && (
                  <Fact label="Local">{info.local.name}</Fact>
                )}
                {info.user?.name && (
                  <Fact label="Vendedor">{info.user.name}</Fact>
                )}
              </div>
              <div className="flex items-center justify-end gap-1 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
                {renderActions(info)}
              </div>
            </div>
          );
        }

        if (view === 'appointments') {
          const custReal = info.customer?.document !== '222222222222';
          const isPro = ['BARBERO', 'PROFESIONAL'].includes(rol);
          const cobrada = Array.isArray(info.sales) && info.sales.length;
          const canCharge =
            !cobrada && !['CANCELADA', 'NO_ASISTIO'].includes(info.status);
          return (
            <div
              key={info.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {info.customer?.name || 'Cita'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-gray-400">
                    {formatDateOnly(info.date)}
                    {info.startTime ? ` · ${info.startTime}` : ''}
                  </p>
                </div>
                <StatusBadge status={info.status} />
              </div>
              <div className="divide-y divide-gray-100 border-t border-gray-100 text-sm">
                {info.service?.name && (
                  <Fact label="Servicio">{info.service.name}</Fact>
                )}
                {info.barber?.name && (
                  <Fact label="Profesional">{info.barber.name}</Fact>
                )}
                {info.local?.name && (
                  <Fact label="Local">{info.local.name}</Fact>
                )}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
                <span className="flex items-center gap-2 pl-1">
                  {!isPro && custReal && info.customer?.phone && (
                    <ConfirmClientButton appt={info} />
                  )}
                  {!isPro && cobrada && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                      Cobrada
                    </span>
                  )}
                  {!isPro && canCharge && (
                    <Link
                      href={`/dashboard/sales?appointment=${info.id}`}
                      className="rounded-lg bg-orange-600 px-2.5 py-1 text-xs font-bold text-white hover:bg-orange-700"
                    >
                      Cobrar
                    </Link>
                  )}
                </span>
                <span className="flex items-center gap-1">{renderActions(info)}</span>
              </div>
            </div>
          );
        }

        if (view === 'expenses') {
          const rows = [
            ['Tipo', info.type],
            ['Pago', info.paymentMethod],
            ['Pagado a', info.paidTo],
            ['Local', info.local?.name],
            ['Proveedor', info.provider?.name],
            ['Fecha', formatDateOnly(info.expenseDate)],
          ];
          return (
            <div
              key={info.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {info.concept || 'Gasto'}
                  </p>
                  <StatusBadge status={info.status} />
                </div>
                <span className="flex-none text-base font-bold text-gray-900">
                  {formatCOP(info.amount)}
                </span>
              </div>
              <div className="divide-y divide-gray-100 border-t border-gray-100 text-sm">
                {rows
                  .filter(([, v]) => v)
                  .map(([label, value]) => (
                    <Fact key={label} label={label}>
                      {value}
                    </Fact>
                  ))}
              </div>
              <div className="flex items-center justify-end gap-1 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
                {renderActions(info)}
              </div>
            </div>
          );
        }

        if (view === 'users') {
          const locals = info.managedLocals?.length
            ? info.managedLocals.map((l) => l.name).join(' · ')
            : info.local?.name;
          const rows = [
            ['Documento', info.document],
            ['Correo', info.email],
            ['Local(es)', locals],
            ['Dirección', info.address],
          ];
          return (
            <div
              key={info.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="flex items-center gap-3 p-3">
                <button
                  type="button"
                  onClick={() => onEditAvatar?.(info)}
                  className="h-11 w-11 flex-none overflow-hidden rounded-full border border-gray-200 bg-orange-50"
                >
                  {info.avatar ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={info.avatar}
                      alt={info.name || 'Foto'}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center text-sm font-bold text-orange-600">
                      {(info.name || '?').charAt(0).toUpperCase()}
                    </span>
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {info.name || '---'}
                  </p>
                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] text-gray-500">
                      {info.role ? roleLabel(info.role, usuario?.company) : '---'}
                    </span>
                    <StatusBadge status={info.status} />
                  </div>
                </div>
              </div>
              <div className="divide-y divide-gray-100 border-t border-gray-100 text-sm">
                {rows
                  .filter(([, v]) => v)
                  .map(([label, value]) => (
                    <Fact key={label} label={label}>
                      {value}
                    </Fact>
                  ))}
                <Fact label="Teléfono">
                  {info.phone ? <WhatsappLink phone={info.phone} /> : '—'}
                </Fact>
              </div>
              <div className="flex items-center justify-end gap-1 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
                {renderActions(info)}
              </div>
            </div>
          );
        }

        if (view === 'services') {
          return (
            <div
              key={info.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {info.name || '---'}
                  </p>
                  {info.description && (
                    <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">
                      {info.description}
                    </p>
                  )}
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={info.status} />
                    {info.duration ? (
                      <span className="text-[11px] text-gray-400">
                        {info.duration} min
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-end gap-1 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
                {renderActions(info)}
              </div>
            </div>
          );
        }

        if (view === 'companies') {
          const rows = [
            ['Tipo', info.type],
            ['Encargado', info.manager],
            ['Correo', info.adminEmail],
            ['Teléfono', info.phone],
            ['Plan', info.plan],
            ['Dominio', info.domain],
            [
              'Paga hasta',
              info.paidUntil ? formatDateOnly(info.paidUntil) : '',
            ],
            [
              'Precio/mes',
              info.monthlyPrice != null ? formatCOP(info.monthlyPrice) : '',
            ],
          ];
          return (
            <div
              key={info.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="flex items-center gap-3 p-3">
                {info.logo && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={info.logo}
                    alt={info.name}
                    className="h-11 w-11 flex-none rounded-xl border border-gray-100 object-contain"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-gray-800">
                    {info.name || '---'}
                  </p>
                  <StatusBadge status={info.status} />
                </div>
              </div>
              <div className="divide-y divide-gray-100 border-t border-gray-100 text-sm">
                {rows
                  .filter(([, v]) => v)
                  .map(([label, value]) => (
                    <Fact key={label} label={label}>
                      {value}
                    </Fact>
                  ))}
              </div>
              <div className="flex items-center justify-end gap-1 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
                {renderActions(info)}
              </div>
            </div>
          );
        }

        if (view === 'providers' || view === 'locals') {
          const rows =
            view === 'providers'
              ? [
                  [
                    'Documento',
                    info.docNumber
                      ? `${info.docType ? info.docType + ' ' : ''}${info.docNumber}`
                      : '',
                  ],
                  ['Contacto', info.contactName],
                  ['Tipo', info.productType],
                  ['Dirección', info.address],
                  ['Ciudad', info.city],
                ]
              : [
                  ['Dirección', info.address],
                  ['Ciudad', info.city],
                  ['Encargado', info.manager?.name],
                ];
          return (
            <div
              key={info.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
            >
              <div className="flex items-start justify-between gap-3 p-3">
                <p className="min-w-0 truncate text-sm font-semibold text-gray-800">
                  {info.name || '---'}
                </p>
                <StatusBadge status={info.status} />
              </div>
              <div className="divide-y divide-gray-100 border-t border-gray-100 text-sm">
                {rows
                  .filter(([, v]) => v)
                  .map(([label, value]) => (
                    <Fact key={label} label={label}>
                      {value}
                    </Fact>
                  ))}
                <Fact label="Teléfono">
                  {info.phone ? <WhatsappLink phone={info.phone} /> : '—'}
                </Fact>
              </div>
              <div className="flex items-center justify-end gap-1 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
                {renderActions(info)}
              </div>
            </div>
          );
        }

        // Categorías / Marcas: tarjeta simple (nombre + descripción + estado).
        return (
          <div
            key={info.id}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
          >
            <div className="flex items-start justify-between gap-3 p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-800">
                  {info.name || '---'}
                </p>
                {info.description && (
                  <p className="mt-0.5 line-clamp-2 text-xs text-gray-500">
                    {info.description}
                  </p>
                )}
                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <StatusBadge status={info.status} />
                  {info.local?.name && (
                    <span className="text-[11px] text-gray-400">
                      {info.local.name}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-1 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
              {renderActions(info)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Celda "etiqueta / valor" de la zona de datos clave (valor solo lectura).
function Fact({ label, children }) {
  return (
    <div className="flex items-center justify-between gap-2 bg-white px-3 py-2">
      <span className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
        {label}
      </span>
      <span className="text-right text-gray-700">{children}</span>
    </div>
  );
}

// Celda de datos en la cuadrícula de 2 columnas: etiqueta arriba y el campo
// (editable con un toque) abajo, para que el editor tenga ancho. El valor va en
// un div (no span) para alojar inputs/desplegables sin romper el HTML.
function GridField({ label, children }) {
  return (
    <div className="min-w-0 bg-white px-3 py-2">
      <div className="text-[10px] font-bold uppercase tracking-wide text-gray-400">
        {label}
      </div>
      <div className="mt-0.5 min-w-0 text-gray-700">{children}</div>
    </div>
  );
}
