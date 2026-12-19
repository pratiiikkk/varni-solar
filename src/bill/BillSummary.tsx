import { billMoney, calculateBill } from "./state";
export function BillSummary({ totals, compact = false }: {
  totals: ReturnType<typeof calculateBill>;
  compact?: boolean;
}) {
  return (
    <div className={compact ? "mt-4 border-t border-slate-200 pt-3" : "mt-5 rounded-xl border border-slate-200 bg-slate-50 p-5"}>
      <div className="flex justify-between gap-3 py-2 text-sm text-slate-600"><span>Subtotal</span><span className="tabular-nums">{billMoney(totals.subtotal)}</span></div>
      {totals.discount > 0 && <div className="flex justify-between gap-3 py-2 text-sm text-slate-600"><span>Discount</span><span className="tabular-nums">−{billMoney(totals.discount)}</span></div>}
      <div className="mt-2 flex justify-between gap-3 border-t border-slate-200 pt-4 text-base font-semibold text-slate-900"><span>Total</span><span className="tabular-nums">{billMoney(totals.total)}</span></div>
      {totals.errors.filter(error => !compact || !error.startsWith("Item ")).map(error => <p role="alert" className="mt-2 text-sm text-red-600" key={error}>{error}</p>)}
    </div>
  );
}
