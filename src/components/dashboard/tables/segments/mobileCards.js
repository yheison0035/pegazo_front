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
import DriveUploadButton from '@/components/dashboard/inventory/driveUploadButton';
import WhatsappLink from './contentData/whatsappLink';
import { customerWhatsappMessage } from '@/lib/loyaltyMessage';
import { formatCOP, formatDateTime } from '@/lib/api/utils/utils';

// Vista de TARJETAS para móvil (reemplaza la tabla en inventario/categorías/
// marcas, donde apilar todas las columnas se vuelve confuso). Muestra solo lo
// esencial + acciones grandes. En escritorio no se usa (la tabla sigue igual).
export default function MobileCards({
  view,
  paginatedData = [],
  rol,
  setSelected,
  setSelectedVariants,
  handleDeleteClick,
  handleToggleStatus,
  setPrinterInvoice,
  setShowModalChangeAdvisor,
  onEditImages,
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
      setPrinterInvoice={setPrinterInvoice}
      handleDelete={() =>
        handleDeleteClick(info.id, info.name || info.code || info.concept)
      }
      handleToggle={() => handleToggleStatus?.(info)}
      setShowModalChangeAdvisor={setShowModalChangeAdvisor}
    />
  );

  return (
    <div className="space-y-3 p-3">
      {paginatedData.map((info) => {
        if (view === 'inventory') {
          const s = Number(info.stock) || 0;
          const min = Number(info.minStock) || 0;
          const low = min > 0 ? s <= min : s <= 3;
          return (
            <div
              key={info.id}
              className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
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
                    src={info?.images?.[0]?.url || '/images/no-image.png'}
                    alt={info.name}
                    className="h-full w-full object-contain"
                  />
                </button>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold text-gray-800">
                    <InventoryNameCell info={info} onRenamed={onRename} />
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-1.5">
                    <StatusBadge status={info.status} />
                    {(info.category?.name || info.brand?.name) && (
                      <span className="truncate text-[11px] text-gray-400">
                        {[info.category?.name, info.brand?.name]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Datos clave */}
              <div className="grid grid-cols-2 gap-px bg-gray-100 text-sm">
                <Fact label="Cantidad">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      low
                        ? 'bg-red-50 text-red-600'
                        : 'bg-green-50 text-green-600'
                    }`}
                  >
                    {stockLabel(info.stock, info.unit)}
                  </span>
                </Fact>
                <Fact label={hasOnlineStore ? 'Precio físico' : 'Precio'}>
                  {formatCOP(info.salePrice) || '—'}
                </Fact>
                {hasOnlineStore && (
                  <Fact label="Precio online">
                    {info.onlinePrice != null
                      ? formatCOP(info.onlinePrice)
                      : 'Usa físico'}
                  </Fact>
                )}
                {showOldPrice && (
                  <Fact label="Precio anterior">
                    {info.oldPrice != null ? formatCOP(info.oldPrice) : '—'}
                  </Fact>
                )}
                {hasOnlineStore && (
                  <Fact label="Tienda online">
                    <InventoryOnlineStockCell
                      info={info}
                      onChanged={onOnlineStock}
                    />
                  </Fact>
                )}
              </div>

              {/* Drive: subir fotos/videos (grande, fácil en el celular) */}
              {hasDriveContent && (
                <div className="border-t border-gray-100 p-3">
                  {info.driveFolderUrl ? (
                    <DriveUploadButton
                      url={info.driveFolderUrl}
                      label="Subir fotos / videos"
                    />
                  ) : (
                    <span className="text-xs text-gray-400">
                      Sin carpeta de Drive
                    </span>
                  )}
                </div>
              )}

              {/* Acciones */}
              <div className="flex items-center justify-end gap-1 border-t border-gray-100 bg-gray-50/60 px-2 py-2">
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

// Celda "etiqueta / valor" de la zona de datos clave.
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
