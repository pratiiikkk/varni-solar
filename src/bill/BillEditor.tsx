import { useState } from "react";
import type { Dispatch } from "react";
import { Copy } from "lucide-react";
import { Field } from "../editor/Field";
import type { Draft, Customer } from "../quotation/state";
import type { BillDraft, BillAction } from "./state";
import { calculateBill } from "./state";
import { BillItemsEditor } from "./BillItemsEditor";
import { BillSummary } from "./BillSummary";
export function BillEditor({
  section,
  bill,
  dispatch,
  quotation,
}: {
  section: string;
  bill: BillDraft;
  dispatch: Dispatch<BillAction>;
  quotation: Draft;
}) {
  const [selected, select] = useState(0),
    totals = calculateBill(bill);
  return (
    <>
      {section === "Details" && (
        <>
          <div className="section-caption">Bill details</div>
          <Field
            label="Bill number"
            value={bill.number}
            onChange={(value) =>
              dispatch({ type: "edited", field: "number", value })
            }
          />
          <div className="two">
            <Field
              label="Bill date"
              type="date"
              value={bill.date}
              onChange={(value) =>
                dispatch({ type: "edited", field: "date", value })
              }
            />
            <Field
              label="Number of panels"
              type="number"
              value={bill.panels}
              onChange={(value) =>
                dispatch({ type: "edited", field: "panels", value })
              }
            />
          </div>
          <div className="section-caption mt-7">Bill to</div>
          {Object.entries(bill.customer).map(([field, value]) => (
            <Field
              key={field}
              label={
                {
                  name: "Customer name",
                  phone: "Phone number",
                  city: "City",
                  address: "Site address",
                }[field]!
              }
              value={value}
              onChange={(value) =>
                dispatch({
                  type: "customerEdited",
                  field: field as keyof Customer,
                  value,
                })
              }
            />
          ))}
          <div className="form-card mt-6">
            <h2>Use your quotation</h2>
            <p className="hint">
              Copy its customer details and add one plan as a bill item.
            </p>
            <label className="field">
              Quotation plan
              <select
                value={Math.min(selected, quotation.plans.length - 1)}
                onChange={(e) => select(Number(e.target.value))}
                className="rounded-lg border border-slate-200 p-3"
              >
                {quotation.plans.map((p, i) => (
                  <option key={i} value={i}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              onClick={() =>
                dispatch({
                  type: "quotationCopied",
                  quotation,
                  planIndex: Math.min(selected, quotation.plans.length - 1),
                })
              }
            >
              <Copy size={16} />
              Copy customer and add plan
            </button>
          </div>
        </>
      )}
      {section === "Items" && <BillItemsEditor bill={bill} dispatch={dispatch} />}
      {section === "Payment" && (
        <>
          <Field
            label="Payment method"
            value={bill.paymentMethod}
            onChange={(value) =>
              dispatch({ type: "edited", field: "paymentMethod", value })
            }
          />
          <Field
            label="Payment reference"
            value={bill.paymentReference}
            onChange={(value) =>
              dispatch({ type: "edited", field: "paymentReference", value })
            }
          />
          <label className="field">
            Bill notes
            <textarea
              className="rounded-lg border border-slate-200 p-3 min-h-28"
              value={bill.notes}
              onChange={(e) =>
                dispatch({
                  type: "edited",
                  field: "notes",
                  value: e.target.value,
                })
              }
            />
          </label>
          <BillSummary totals={totals} />
        </>
      )}
    </>
  );
}