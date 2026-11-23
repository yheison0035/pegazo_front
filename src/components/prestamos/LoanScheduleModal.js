'use client';

import { XMarkIcon, PrinterIcon } from '@heroicons/react/24/outline';
import { formatCOP, formatDateOnly } from '@/lib/api/utils/utils';
import { FREQ_LABEL, AMORT_LABEL } from '@/lib/loanPlan';
import { useAuth } from '@/context/authContext';
import Button from '@/components/ui/Button';
import AmortizationTable from './AmortizationTable';

// Plan de pagos del préstamo para entregar al cliente: imprimir (o guardar en
// PDF desde el navegador) o enviar un resumen por WhatsApp.
export default function LoanScheduleModal({ loan, onClose }) {
  const { usuario } = useAuth();
  if (!loan) return null;
  const company = usuario?.company || {};
  const s = loan.summary || {};
  const inst = loan.installments || [];
  const pending = inst.filter((i) => i.status !== 'PAGADA');
  const esc = (v) => String(v ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  const text = [
    `*${company.name || 'Plan de pagos'}* — Préstamo ${loan.code}`,
    `Cliente: ${loan.customer?.name || ''}`,
    `Capital: ${formatCOP(loan.principal)} · Tasa: ${loan.interestRate}% mensual · ${loan.termCount} cuotas ${FREQ_LABEL[loan.frequency]?.toLowerCase() || ''}`,
    `Total a pagar: ${formatCOP(loan.totalAmount)}`,
    '',
    ...pending.slice(0, 12).map((i) => `Cuota ${i.number}: ${formatDateOnly(i.dueDate)} → ${formatCOP(i.pendingTotal || i.total)}`),
    pending.length > 12 ? `… y ${pending.length - 12} cuotas más` : '',
    '',
    `Saldo pendiente hoy: ${formatCOP(s.pendingTotal || 0)}`,
    '¡Gracias por tu confianza!',
  ].filter((l) => l !== null && l !== undefined).join('\n');
  const phone = String(loan.customer?.phone || '').replace(/\s+/g, '');
  const wa = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;

  const print = () => {
    const w = window.open('', '_blank', 'width=720,height=900');
    if (!w) return;
    const rows = inst
      .map(
        (i) =>
          `<tr><td>${i.number}</td><td>${esc(formatDateOnly(i.dueDate))}</td><td class="r">${esc(formatCOP(i.capital))}</td><td class="r">${esc(formatCOP(i.interest))}</td><td class="r b">${esc(formatCOP(i.total))}</td><td>${esc(i.status === 'PAGADA' ? 'Pagada' : i.status === 'VENCIDA' ? 'Vencida' : i.status === 'PARCIAL' ? 'Parcial' : 'Pendiente')}</td></tr>`,
      )
      .join('');
    w.document.write(`<html><head><title>Plan de pagos ${esc(loan.code)}</title><style>body{font-family:system-ui,sans-serif;padding:24px;color:#111}h1{font-size:18px;margin:0}h2{font-size:14px;margin:2px 0 12px;color:#555;font-weight:400}table{width:100%;border-collapse:collapse;font-size:12px;margin-top:12px}th,td{padding:6px 8px;border-bottom:1px solid #e5e7eb;text-align:left}th{background:#f9fafb;font-size:11px;text-transform:uppercase;color:#6b7280}.r{text-align:right}.b{font-weight:700}.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:8px}.k{border:1px solid #e5e7eb;border-radius:8px;padding:8px}.k small{display:block;color:#6b7280;font-size:10px;text-transform:uppercase}.k b{font-size:13px}.f{margin-top:24px;font-size:11px;color:#6b7280}.sign{margin-top:40px;display:flex;gap:40px}.sign div{flex:1;border-top:1px solid #111;padding-top:4px;font-size:11px}</style></head><body>
      <h1>${esc(company.name || '')}</h1><h2>Plan de pagos · Préstamo ${esc(loan.code)} · ${esc(loan.customer?.name || '')}${loan.customer?.document ? ' · CC ' + esc(loan.customer.document) : ''}</h2>
      <div class="grid">
        <div class="k"><small>Capital</small><b>${esc(formatCOP(loan.principal))}</b></div>
        <div class="k"><small>Tasa</small><b>${esc(loan.interestRate)}% mensual</b></div>
        <div class="k"><small>Plazo</small><b>${esc(loan.termCount)} cuotas ${esc(FREQ_LABEL[loan.frequency] || '')}</b></div>
        <div class="k"><small>Total a pagar</small><b>${esc(formatCOP(loan.totalAmount))}</b></div>
      </div>
      <p class="f">Sistema: ${esc(AMORT_LABEL[loan.amortization] || loan.amortization)} · Mora: ${esc(loan.moraRate)}% mensual sobre capital vencido${loan.graceDays ? ' · ' + esc(loan.graceDays) + ' días de gracia' : ''} · Primera cuota: ${esc(formatDateOnly(loan.firstDueDate))}</p>
      <table><thead><tr><th>#</th><th>Vence</th><th class="r">Capital</th><th class="r">Interés</th><th class="r">Cuota</th><th>Estado</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="sign"><div>Firma del cliente</div><div>Firma del asesor</div></div>
      <p class="f">Generado el ${esc(formatDateOnly(new Date()))}. Saldo pendiente a la fecha: ${esc(formatCOP(s.pendingTotal || 0))}.</p>
      <script>window.print();<\/script></body></html>`);
    w.document.close();
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="flex items-start justify-between border-b border-gray-100 px-6 py-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Plan de pagos</h3>
            <p className="text-sm text-gray-500">{loan.code} · {loan.customer?.name} · {loan.termCount} cuotas {FREQ_LABEL[loan.frequency]?.toLowerCase()}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="rounded-lg p-1 text-gray-400 hover:bg-gray-100"><XMarkIcon className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <AmortizationTable installments={inst} withStatus />
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-gray-100 px-6 py-4">
          <Button variant="secondary" icon={PrinterIcon} onClick={print}>Imprimir / PDF</Button>
          {phone ? (
            <Button variant="success" href={wa} target="_blank" rel="noopener noreferrer">Enviar resumen por WhatsApp</Button>
          ) : (
            <Button variant="secondary" onClick={() => navigator.clipboard?.writeText(text)}>Copiar resumen</Button>
          )}
          <Button variant="primary" onClick={onClose}>Listo</Button>
        </div>
      </div>
    </div>
  );
}
