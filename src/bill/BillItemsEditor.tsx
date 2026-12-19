import { useLayoutEffect, useRef } from "react";
import type { Dispatch } from "react";
import { Plus, Trash2 } from "lucide-react";
import { billMoney, calculateBill } from "./state";
import type { BillAction, BillDraft } from "./state";
import { BillSummary } from "./BillSummary";

export function BillItemsEditor({ bill, dispatch }: {
  bill: BillDraft;
  dispatch: Dispatch<BillAction>;
}) {
  const totals = calculateBill(bill);
  const list = useRef<HTMLDivElement>(null);
  const focusNewItem = useRef(false);
  useLayoutEffect(() => {
    if (!focusNewItem.current) return;
    focusNewItem.current = false;
    const input = list.current?.querySelector<HTMLTextAreaElement>("section:last-child textarea");
    input?.focus({ preventScroll: true });
    input?.scrollIntoView({ block: "nearest", behavior: "instant" });
  }, [bill.items.length]);
  const inputClass = "w-full min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-base text-slate-900 shadow-xs focus:border-blue-400 focus:outline-2 focus:outline-blue-100";
  return (
    <>
      <div className="mb-4 flex items-center justify-between text-sm">
        <span className="font-semibold text-slate-700">Bill items</span>
        <span className="text-slate-500">{bill.items.length} {bill.items.length === 1 ? "item" : "items"}</span>
      </div>
      <div ref={list} className="space-y-3">
        {bill.items.map((item, index) => {
          const errors = totals.errors.filter(error => error.startsWith(`Item ${index + 1} `));
          return (
            <section key={index} aria-label={`Item ${index + 1}`} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Item {String(index + 1).padStart(2, "0")}</span>
                <button type="button" className="icon-danger h-9 w-9 p-0" aria-label={`Remove item ${index + 1}`} title={bill.items.length === 1 ? "Keep at least one item" : "Remove item"} disabled={bill.items.length === 1} onClick={() => dispatch({ type: "itemRemoved", index })}>
                  <Trash2 size={16} />
                </button>
              </div>
              <label className="mb-4 block text-sm font-medium text-slate-600">
                Description
                <textarea className={`${inputClass} mt-2 block min-h-20 resize-y`} rows={2} placeholder="e.g. Solar panel cleaning and installation" value={item.description} onChange={e => dispatch({ type: "itemEdited", index, field: "description", value: e.target.value })} />
              </label>
              <div className="grid grid-cols-2 gap-3 min-[480px]:grid-cols-[1fr_1fr_auto]">
                {(["quantity", "rate"] as const).map(field => (
                  <label key={field} className="min-w-0 text-sm font-medium text-slate-600">
                    {field === "quantity" ? "Quantity" : "Rate (₹)"}
                    <input className={`${inputClass} mt-2 tabular-nums`} aria-label={`${field === "quantity" ? "Quantity" : "Rate"} for item ${index + 1}`} type="number" inputMode="decimal" min={field === "quantity" ? "0.001" : "0"} step={field === "quantity" ? "0.001" : "0.01"} value={item[field]} onChange={e => dispatch({ type: "itemEdited", index, field, value: e.target.value })} />
                  </label>
                ))}
                <div className="col-span-2 flex items-center justify-between border-t border-slate-100 pt-3 min-[480px]:col-span-1 min-[480px]:block min-[480px]:min-w-24 min-[480px]:border-0 min-[480px]:pt-0 min-[480px]:text-right">
                  <span className="text-sm text-slate-500">Amount</span>
                  <div className="min-[480px]:mt-4 font-semibold tabular-nums text-slate-900">{errors.length ? "—" : billMoney(totals.lines[index])}</div>
                </div>
              </div>
              {errors.map(error => <p key={error} role="alert" className="mt-3 text-sm text-red-600">{error}</p>)}
            </section>
          );
        })}
      </div>
      <button type="button" className="mt-3 min-h-11 w-full border-dashed border-blue-200 bg-blue-50 text-blue-700" onClick={() => { focusNewItem.current = true; dispatch({ type: "itemAdded" }); }}>
        <Plus size={16} /> Add another item
      </button>
      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <label className="flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-slate-600">
          <span>Discount <span className="font-normal text-slate-400">(₹, optional)</span></span>
          <input aria-label="Discount (₹)" className={`${inputClass} !w-36 text-right tabular-nums`} type="number" inputMode="decimal" min="0" step="0.01" value={bill.discount} onChange={e => dispatch({ type: "edited", field: "discount", value: e.target.value })} />
        </label>
        <BillSummary totals={totals} compact />
      </div>
    </>
  );
}
