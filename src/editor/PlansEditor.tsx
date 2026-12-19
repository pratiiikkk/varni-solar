import {
  FileText,
  Users,
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  RotateCcw,
} from "lucide-react";
import { Field } from "./Field";
import { money } from "../document/format";
import type { EditorProps } from "./types";
import type { Customer, Plan } from "../quotation/state";
export function PlansEditor({ quotation, dispatch }: EditorProps) {
  const { customer, date, panels, plans, rows, terms } = quotation.draft;
  const { activePlan } = quotation;
  return (
    <>
      <div className="plan-picker">
        {plans.map((p, i) => (
          <button
            key={i}
            className={activePlan === i ? "selected" : ""}
            onClick={() => dispatch({ type: "planSelected", index: i })}
          >
            {p.name || "Untitled plan"}
            <span>{money(p.price)}</span>
          </button>
        ))}
        <button
          className="add-plan"
          onClick={() => dispatch({ type: "planAdded" })}
        >
          <Plus size={17} />
          Add plan
        </button>
      </div>
      {plans
        .slice(
          Math.min(activePlan, plans.length - 1),
          Math.min(activePlan, plans.length - 1) + 1,
        )
        .map((p) => {
          const i = Math.min(activePlan, plans.length - 1);
          return (
            <section key={i} className="form-card">
              <div className="flex items-center justify-between gap-3 mb-5">
                <h2>Plan details</h2>
                <button
                  className="icon-danger"
                  title="Remove this plan"
                  aria-label={"Remove " + p.name}
                  disabled={plans.length === 1}
                  onClick={() => dispatch({ type: "planRemoved", index: i })}
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {Object.entries(p).map(([k, v]) => (
                <Field
                  key={k}
                  label={
                    {
                      name: "Plan name",
                      price: "Final price (₹)",
                      service: "Free service duration",
                      description: "Short description",
                    }[k]!
                  }
                  type={k === "price" ? "number" : "text"}
                  value={v}
                  onChange={(value) =>
                    dispatch({
                      type: "planEdited",
                      index: i,
                      field: k as keyof Plan,
                      value,
                    })
                  }
                />
              ))}
              <p className="text-xs text-slate-500">
                Enter 0 for no free service. Prices are entered manually.
              </p>
              <button
                className="mt-5"
                onClick={() => dispatch({ type: "planDuplicated", index: i })}
              >
                <Copy size={15} />
                Duplicate plan
              </button>
            </section>
          );
        })}
    </>
  );
}
