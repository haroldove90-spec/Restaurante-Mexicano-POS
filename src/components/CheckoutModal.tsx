import React, { useState } from 'react';
import {
  X,
  Banknote,
  CreditCard,
  Smartphone,
  Split,
  Printer,
  Copy,
  CheckCircle2,
  MessageCircle,
  Users,
} from 'lucide-react';
import { Order, PaymentMethod, Transaction } from '../types/pos';
import { formatMXN } from '../data/seedData';
import { usePOS } from '../context/POSContext';

interface CheckoutModalProps {
  order: Order;
  cashierName: string;
  initialCash?: number;
  onClose: () => void;
  onPaid: (tx: Transaction) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  order,
  cashierName,
  initialCash,
  onClose,
  onPaid,
}) => {
  const { chargeOrder, notify } = usePOS();
  const [method, setMethod] = useState<PaymentMethod>('efectivo');
  const [tipPct, setTipPct] = useState<number>(10);
  const [customTip, setCustomTip] = useState<string>('');
  const [splitWays, setSplitWays] = useState<number>(1);
  const [cashReceived, setCashReceived] = useState<string>(
    initialCash ? String(initialCash) : ''
  );
  const [mixEfectivo, setMixEfectivo] = useState<string>('');
  const [mixTarjeta, setMixTarjeta] = useState<string>('');
  const [mixTransfer, setMixTransfer] = useState<string>('');
  const [completedTx, setCompletedTx] = useState<Transaction | null>(null);
  const [copied, setCopied] = useState(false);

  const subtotal = order.items.reduce((acc, i) => acc + i.price * i.qty, 0);
  const iva = Number((subtotal * 0.16).toFixed(2));
  const baseTotal = Number((subtotal + iva).toFixed(2));
  const tipAmount =
    customTip !== ''
      ? Math.max(0, parseFloat(customTip) || 0)
      : Number(((subtotal * tipPct) / 100).toFixed(2));
  const grandTotal = Number((baseTotal + tipAmount).toFixed(2));
  const perPerson = splitWays > 1 ? grandTotal / splitWays : grandTotal;

  const cashNum = parseFloat(cashReceived) || 0;
  const change = method === 'efectivo' && cashNum >= grandTotal ? cashNum - grandTotal : 0;

  const mixSum =
    (parseFloat(mixEfectivo) || 0) +
    (parseFloat(mixTarjeta) || 0) +
    (parseFloat(mixTransfer) || 0);

  const canConfirm =
    method === 'efectivo'
      ? cashReceived === '' || cashNum >= grandTotal
      : method === 'mixto'
        ? Math.abs(mixSum - grandTotal) < 0.05
        : true;

  const handleConfirm = () => {
    const tx = chargeOrder({
      orderId: order.id,
      paymentMethod: method,
      tip: tipAmount,
      amountReceived: method === 'efectivo' ? cashNum || grandTotal : grandTotal,
      changeGiven: method === 'efectivo' ? change : 0,
      cashierName,
      mixedBreakdown:
        method === 'mixto'
          ? {
              efectivo: parseFloat(mixEfectivo) || 0,
              tarjeta: parseFloat(mixTarjeta) || 0,
              transferencia: parseFloat(mixTransfer) || 0,
            }
          : undefined,
    });
    if (tx) {
      setCompletedTx(tx);
      onPaid(tx);
    }
  };

  const buildTicketText = (tx: Transaction) => {
    const lines = [
      'EL COMAL — Antojitos & Tacos',
      `Folio: ${tx.folio} | ${tx.label}`,
      `Fecha: ${new Date(tx.paidAt).toLocaleString('es-MX')}`,
      `Mesero: ${tx.waiterName} | Cajero: ${tx.cashierName}`,
      '--------------------------------',
      ...tx.itemsSummary.map(
        (i) => `${i.qty}x ${i.name}  ${formatMXN(i.qty * i.price)}`
      ),
      '--------------------------------',
      `Subtotal: ${formatMXN(tx.subtotal)}`,
      `IVA (16%): ${formatMXN(tx.iva)}`,
      `Propina: ${formatMXN(tx.tip)}`,
      `TOTAL: ${formatMXN(tx.total)}`,
      `Método: ${tx.paymentMethod.toUpperCase()}`,
      '¡Gracias por su visita!',
    ];
    return lines.join('\n');
  };

  const handleCopyTicket = async () => {
    if (!completedTx) return;
    try {
      await navigator.clipboard.writeText(buildTicketText(completedTx));
      setCopied(true);
      notify('Ticket copiado al portapapeles', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      notify('No se pudo copiar el ticket', 'warning');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white text-[#1D2630] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-[#1D3A40] px-5 py-4 text-white">
          <div>
            <h2 className="font-display text-lg font-bold">
              {completedTx
                ? `Ticket de Venta ${completedTx.folio}`
                : `Cobrar ${order.tableNumber ? `Mesa ${order.tableNumber}` : order.customerName || 'Para Llevar'}`}
            </h2>
            <div className="text-xs text-teal-100/80">
              Folio {order.folio} · Mesero {order.waiterName}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 cursor-pointer"
            aria-label="Cerrar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Completed Ticket View */}
        {completedTx ? (
          <div className="flex-1 overflow-y-auto p-5">
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-[#EBFBF2] p-3.5 text-[#0F8B4F]">
              <CheckCircle2 className="h-6 w-6 shrink-0" />
              <div>
                <div className="text-sm font-bold">Pago registrado con éxito</div>
                <div className="text-xs">
                  {order.tableNumber
                    ? `Mesa ${order.tableNumber} liberada automáticamente.`
                    : 'Pedido para llevar liquidado.'}
                </div>
              </div>
            </div>

            <div className="printable-area mx-auto max-w-sm rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5 font-mono text-xs text-slate-800">
              <div className="text-center">
                <div className="text-base font-extrabold tracking-wide">EL COMAL</div>
                <div className="text-[11px] text-slate-500">Antojitos & Tacos</div>
                <div className="mt-2 border-t border-dashed border-slate-300 pt-2">
                  <div>{completedTx.label} · Folio {completedTx.folio}</div>
                  <div>{new Date(completedTx.paidAt).toLocaleString('es-MX')}</div>
                </div>
              </div>

              <div className="my-3 space-y-1.5 border-y border-dashed border-slate-300 py-3">
                {completedTx.itemsSummary.map((item, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <span className="truncate">
                      {item.qty}× {item.name}
                    </span>
                    <span className="tabular-nums shrink-0">
                      {formatMXN(item.qty * item.price)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatMXN(completedTx.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>IVA (16%)</span>
                  <span className="tabular-nums">{formatMXN(completedTx.iva)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Propina</span>
                  <span className="tabular-nums">{formatMXN(completedTx.tip)}</span>
                </div>
                <div className="mt-2 flex justify-between border-t border-slate-300 pt-2 text-sm font-bold">
                  <span>TOTAL</span>
                  <span className="tabular-nums">{formatMXN(completedTx.total)}</span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Método</span>
                  <span className="uppercase font-semibold">{completedTx.paymentMethod}</span>
                </div>
                {completedTx.paymentMethod === 'efectivo' && change > 0 && (
                  <div className="flex justify-between text-[11px] text-[#0F8B4F] font-semibold">
                    <span>Cambio entregado</span>
                    <span className="tabular-nums">{formatMXN(change)}</span>
                  </div>
                )}
              </div>
              <div className="mt-4 text-center text-[11px] text-slate-500">
                ¡Gracias por su preferencia!
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#1D3A40] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#142B30] transition cursor-pointer"
              >
                <Printer className="h-4 w-4" />
                <span>Imprimir</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(buildTicketText(completedTx))}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-[#12B76A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0F9F5B] transition"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={handleCopyTicket}
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                <Copy className="h-4 w-4" />
                <span>{copied ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* Payment Entry View */
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {/* Summary Totals */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl bg-[#F4F6F8] p-3">
                <div className="text-[11px] text-slate-500">Subtotal</div>
                <div className="font-mono text-sm font-bold tabular-nums">{formatMXN(subtotal)}</div>
              </div>
              <div className="rounded-xl bg-[#F4F6F8] p-3">
                <div className="text-[11px] text-slate-500">IVA (16%)</div>
                <div className="font-mono text-sm font-bold tabular-nums">{formatMXN(iva)}</div>
              </div>
              <div className="rounded-xl bg-[#F4F6F8] p-3">
                <div className="text-[11px] text-slate-500">Propina</div>
                <div className="font-mono text-sm font-bold text-[#12B76A] tabular-nums">{formatMXN(tipAmount)}</div>
              </div>
              <div className="rounded-xl bg-[#1D3A40] p-3 text-white">
                <div className="text-[11px] text-teal-100/80">Total a Pagar</div>
                <div className="font-mono text-base font-extrabold tabular-nums">{formatMXN(grandTotal)}</div>
              </div>
            </div>

            {/* Tip Selector & Split Bill */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Propina
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[0, 10, 15, 20].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => {
                        setTipPct(pct);
                        setCustomTip('');
                      }}
                      className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                        customTip === '' && tipPct === pct
                          ? 'bg-[#E55A3C] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
                <input
                  type="number"
                  min="0"
                  placeholder="Otra cantidad ($)"
                  value={customTip}
                  onChange={(e) => setCustomTip(e.target.value)}
                  className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-[#1D3A40]"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                  <Users className="h-3.5 w-3.5" />
                  División simple de cuenta
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[1, 2, 3, 4].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setSplitWays(w)}
                      className={`rounded-lg py-2 text-xs font-bold transition cursor-pointer ${
                        splitWays === w
                          ? 'bg-[#1D3A40] text-white'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {w === 1 ? 'Única' : `÷ ${w}`}
                    </button>
                  ))}
                </div>
                {splitWays > 1 && (
                  <div className="mt-2 rounded-lg bg-[#EEF4FF] px-3 py-1.5 text-xs font-semibold text-[#1D4ED8] tabular-nums">
                    Cada persona paga: {formatMXN(perPerson)}
                  </div>
                )}
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Método de Pago
              </label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    { id: 'efectivo', label: 'Efectivo', icon: Banknote },
                    { id: 'tarjeta', label: 'Tarjeta', icon: CreditCard },
                    { id: 'transferencia', label: 'Transferencia', icon: Smartphone },
                    { id: 'mixto', label: 'Pago Mixto', icon: Split },
                  ] as const
                ).map((m) => {
                  const Icon = m.icon;
                  const active = method === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMethod(m.id)}
                      className={`flex min-h-[48px] flex-col items-center justify-center gap-1 rounded-xl border-2 px-3 py-2 text-xs font-bold transition cursor-pointer ${
                        active
                          ? 'border-[#12B76A] bg-[#EBFBF2] text-[#0F8B4F]'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Icon className="h-4.5 w-4.5" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Cash Input */}
            {method === 'efectivo' && (
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Efectivo recibido
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder={grandTotal.toFixed(2)}
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                    className="flex-1 min-w-[140px] rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-lg font-bold outline-none focus:border-[#12B76A] tabular-nums"
                  />
                  {[grandTotal, 200, 500, 1000].map((v, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setCashReceived(v.toFixed(2))}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#1D3A40] hover:bg-slate-100 cursor-pointer tabular-nums"
                    >
                      {i === 0 ? 'Exacto' : `$${v}`}
                    </button>
                  ))}
                </div>
                {cashNum > 0 && (
                  <div className="mt-3 flex items-center justify-between text-sm font-bold">
                    <span className={cashNum >= grandTotal ? 'text-[#0F8B4F]' : 'text-red-600'}>
                      {cashNum >= grandTotal ? 'Cambio a devolver:' : 'Falta cubrir:'}
                    </span>
                    <span
                      className={`font-mono text-lg tabular-nums ${
                        cashNum >= grandTotal ? 'text-[#0F8B4F]' : 'text-red-600'
                      }`}
                    >
                      {formatMXN(Math.abs(cashNum - grandTotal))}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Mixed Payment Inputs */}
            {method === 'mixto' && (
              <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Efectivo ($)</label>
                    <input
                      type="number"
                      min="0"
                      value={mixEfectivo}
                      onChange={(e) => setMixEfectivo(e.target.value)}
                      placeholder="0.00"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Tarjeta ($)</label>
                    <input
                      type="number"
                      min="0"
                      value={mixTarjeta}
                      onChange={(e) => setMixTarjeta(e.target.value)}
                      placeholder="0.00"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-600">Transferencia ($)</label>
                    <input
                      type="number"
                      min="0"
                      value={mixTransfer}
                      onChange={(e) => setMixTransfer(e.target.value)}
                      placeholder="0.00"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold tabular-nums"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">
                    Capturado: <span className="font-mono tabular-nums">{formatMXN(mixSum)}</span>
                  </span>
                  <span
                    className={`font-mono tabular-nums ${
                      Math.abs(mixSum - grandTotal) < 0.05 ? 'text-[#0F8B4F]' : 'text-[#E55A3C]'
                    }`}
                  >
                    Restante: {formatMXN(grandTotal - mixSum)}
                  </span>
                </div>
              </div>
            )}

            {/* Confirm Button */}
            <button
              type="button"
              disabled={!canConfirm}
              onClick={handleConfirm}
              className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#12B76A] text-base font-bold text-white shadow-sm hover:bg-[#0F9F5B] disabled:cursor-not-allowed disabled:bg-slate-300 active:scale-[0.99] transition cursor-pointer"
            >
              <span>Confirmar Cobro</span>
              <span className="font-mono tabular-nums">{formatMXN(grandTotal)}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
