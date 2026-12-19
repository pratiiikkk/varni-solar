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
export function TermsEditor({ quotation, dispatch }: EditorProps) {
  const { customer, date, panels, plans, rows, terms } = quotation.draft;
  const { activePlan } = quotation;
  return (
    <>
      <p className="hint">
        Gujarati and English are supported. Use the controls to reorder terms.
      </p>
      {terms.map((t, i) => (
        <div className="term-editor" key={i}>
          <textarea
            aria-label={"Term " + (i + 1)}
            value={t}
            onChange={(e) =>
              dispatch({ type: "termEdited", index: i, value: e.target.value })
            }
          />
          <div>
            {[
              [-1, ArrowUp],
              [1, ArrowDown],
            ].map(([delta, Icon]) => {
              const n = delta as number;
              const I = Icon as typeof ArrowUp;
              return (
                <button
                  key={n}
                  aria-label={n < 0 ? "Move up" : "Move down"}
                  disabled={i + n < 0 || i + n >= terms.length}
                  onClick={() =>
                    dispatch({
                      type: "termMoved",
                      index: i,
                      direction: n as -1 | 1,
                    })
                  }
                >
                  <I size={15} />
                </button>
              );
            })}
            <button
              aria-label="Delete term"
              onClick={() => dispatch({ type: "termRemoved", index: i })}
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      ))}
      <button onClick={() => dispatch({ type: "termAdded" })}>
        <Plus size={16} />
        Add term
      </button>
    </>
  );
}
