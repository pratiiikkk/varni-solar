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
export function ComparisonEditor({ quotation, dispatch }: EditorProps) {
  const { customer, date, panels, plans, rows, terms } = quotation.draft;
  const { activePlan } = quotation;
  return (
    <>
      <div className="flex items-center justify-between gap-3 mb-4">
        <span className="text-sm text-slate-500">
          {rows.length} fields · {plans.length} plans
        </span>
        <button onClick={() => dispatch({ type: "fieldAdded" })}>
          <Plus size={16} />
          Add field
        </button>
      </div>
      <p className="text-xs text-slate-500 mb-4">
        Click any cell to edit. Scroll sideways to see more plans.
      </p>
      <div className="matrix-scroll">
        <table className="edit-matrix">
          <thead>
            <tr>
              <th>Equipment</th>
              {plans.map((p, i) => (
                <th key={i}>{p.name}</th>
              ))}
              <th>
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (
                  <td key={j}>
                    <textarea
                      aria-label={
                        (j ? plans[j - 1].name : "Field name") + " - " + r[0]
                      }
                      value={v}
                      rows={2}
                      onChange={(e) =>
                        dispatch({
                          type: "fieldEdited",
                          row: i,
                          column: j,
                          value: e.target.value,
                        })
                      }
                    />
                  </td>
                ))}
                <td>
                  <button
                    className="icon-danger"
                    aria-label={"Remove field " + r[0]}
                    onClick={() => dispatch({ type: "fieldRemoved", index: i })}
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-slate-500 mt-4">
        Free service is linked to each plan and appears automatically in the
        PDF.
      </p>
    </>
  );
}
