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
export function DetailsEditor({ quotation, dispatch }: EditorProps) {
  const { customer, date, panels, plans, rows, terms } = quotation.draft;
  const { activePlan } = quotation;
  return (
    <>
      <div className="section-caption">
        <FileText size={16} />
        Quotation details
      </div>
      <div className="two">
        <Field
          label="Date"
          value={date}
          onChange={(value) => dispatch({ type: "dateEdited", value })}
          type="date"
        />
        <Field
          label="Number of panels"
          value={panels}
          onChange={(value) => dispatch({ type: "panelsEdited", value })}
          type="number"
        />
      </div>
      <div className="section-caption mt-7">
        <Users size={16} />
        Customer details{" "}
        <span className="ml-auto text-xs font-normal text-slate-400">
          Optional
        </span>
      </div>
      {Object.entries(customer).map(([key, v]) => (
        <Field
          key={key}
          label={
            {
              name: "Customer name",
              phone: "Phone number",
              city: "City",
              address: "Site address",
            }[key]!
          }
          value={v}
          onChange={(value) =>
            dispatch({
              type: "customerEdited",
              field: key as keyof Customer,
              value,
            })
          }
        />
      ))}
    </>
  );
}
