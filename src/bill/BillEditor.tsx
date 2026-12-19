import { useState } from "react";
import type { Dispatch } from "react";
import { Plus, Trash2, Copy } from "lucide-react";
import { Field } from "../editor/Field";
import type { Draft, Customer } from "../quotation/state";
import type { BillDraft, BillAction, BillItem } from "./state";
import { billMoney, calculateBill } from "./state";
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
      {section === "Items" && (
        <>
          <div className="flex items-center justify-between mb-5">
            <span className="text-sm text-slate-500">
              {bill.items.length} items
            </span>
            <button onClick={() => dispatch({ type: "itemAdded" })}>
              <Plus size={16} />
              Add item
            </button>
          </div>
          {bill.items.map((item, index) => (
            <div className="form-card mb-4" key={index}>
              <div className="flex justify-between items-center mb-4">
                <h2>Item {index + 1}</h2>
                <button
                  className="icon-danger"
                  aria-label={"Remove item " + (index + 1)}
                  disabled={bill.items.length === 1}
                  onClick={() => dispatch({ type: "itemRemoved", index })}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <Field
                label="Description"
                value={item.description}
                onChange={(value) =>
                  dispatch({
                    type: "itemEdited",
                    index,
                    field: "description",
                    value,
                  })
                }
              />
              <div className="two">
                {(["quantity", "rate"] as const).map((field) => (
                  <Field
                    key={field}
                    label={field === "quantity" ? "Quantity" : "Unit rate (₹)"}
                    value={item[field]}
                    type="number"
                    onChange={(value) =>
                      dispatch({
                        type: "itemEdited",
                        index,
                        field: field as keyof BillItem,
                        value,
                      })
                    }
                  />
                ))}
              </div>
              <div className="text-right font-semibold text-blue-700">
                {billMoney(totals.lines[index])}
              </div>
            </div>
          ))}
          <Summary totals={totals} />
        </>
      )}
      {section === "Payment" && (
        <>
          <div className="two">
            <Field
              label="Discount (₹)"
              type="number"
              value={bill.discount}
              onChange={(value) =>
                dispatch({ type: "edited", field: "discount", value })
              }
            />
            <Field
              label="Amount paid (₹)"
              type="number"
              value={bill.paid}
              onChange={(value) =>
                dispatch({ type: "edited", field: "paid", value })
              }
            />
          </div>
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
          <Summary totals={totals} />
        </>
      )}
    </>
  );
}
function Summary({ totals }: { totals: ReturnType<typeof calculateBill> }) {
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 mt-5">
      {[
        ["Subtotal", totals.subtotal],
        ["Discount", totals.discount],
        ["Total", totals.total],
        ["Amount paid", totals.paid],
        ["Balance due", totals.balance],
        ...(totals.credit ? [["Credit / excess paid", totals.credit]] : []),
      ].map(([name, value]) => (
        <div className="flex justify-between gap-3 py-2 text-sm" key={name}>
          <span>{name}</span>
          <strong>{billMoney(Number(value))}</strong>
        </div>
      ))}
      <p className="text-sm text-blue-700 font-semibold mt-3">
        {totals.status}
      </p>
      {totals.errors.map((error) => (
        <p role="alert" className="text-sm text-red-600 mt-2" key={error}>
          {error}
        </p>
      ))}
    </div>
  );
}
