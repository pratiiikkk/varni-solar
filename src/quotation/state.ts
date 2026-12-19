import type { PresetContent } from "../presets/model.ts";
import {
  originalPlans,
  originalRows,
  originalTerms,
  today,
} from "./defaults.ts";
export type Plan = {
  name: string;
  price: string;
  service: string;
  description: string;
};
export type Customer = {
  name: string;
  phone: string;
  city: string;
  address: string;
};
export type Draft = {
  customer: Customer;
  date: string;
  panels: string;
  plans: Plan[];
  rows: string[][];
  terms: string[];
};
type Snapshot = Pick<Draft, "plans" | "rows"> & {
  activePlan: number;
};
export type QuotationState = {
  draft: Draft;
  activePlan: number;
  undo: Snapshot | null;
};
export type QuotationAction =
  | { type: "presetLoaded"; content: PresetContent }
  | {
      type: "customerEdited";
      field: keyof Customer;
      value: string;
    }
  | {
      type: "dateEdited" | "panelsEdited";
      value: string;
    }
  | {
      type: "planSelected" | "planRemoved" | "planDuplicated";
      index: number;
    }
  | {
      type: "planAdded";
    }
  | {
      type: "planEdited";
      index: number;
      field: keyof Plan;
      value: string;
    }
  | {
      type: "fieldAdded";
    }
  | {
      type: "fieldRemoved";
      index: number;
    }
  | {
      type: "fieldEdited";
      row: number;
      column: number;
      value: string;
    }
  | {
      type: "termAdded";
    }
  | {
      type: "termRemoved";
      index: number;
    }
  | {
      type: "termEdited";
      index: number;
      value: string;
    }
  | {
      type: "termMoved";
      index: number;
      direction: -1 | 1;
    }
  | {
      type: "undoRequested" | "undoDismissed";
    }
  | {
      type: "reset";
      date?: string;
    };
function defaults(date = today()): Draft {
  return {
    customer: { name: "", phone: "", city: "", address: "" },
    date,
    panels: "6",
    plans: originalPlans.map((p) => ({ ...p })),
    rows: originalRows.map((r) => [...r]),
    terms: [...originalTerms],
  };
}
const record = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
const text = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;
/** Restores the existing stored draft shape and owns its plan-column invariant. */
export function createQuotation(
  value: unknown = {},
  date = today(),
): QuotationState {
  const source = record(value),
    fallback = defaults(date),
    customer = record(source.customer);
  const plans =
    Array.isArray(source.plans) && source.plans.length > 0
      ? source.plans.map((p) => {
          const v = record(p);
          return {
            name: text(v.name, "Untitled plan"),
            price: text(v.price, "0"),
            service: text(v.service, "0"),
            description: text(v.description),
          };
        })
      : fallback.plans;
  const rows = Array.isArray(source.rows)
    ? source.rows
        .filter(Array.isArray)
        .map((r) => [text(r[0]), ...plans.map((_, i) => text(r[i + 1]))])
    : fallback.rows.map((r) => [r[0], ...plans.map((_, i) => r[i + 1] || "")]);
  return {
    draft: {
      customer: {
        name: text(customer.name),
        phone: text(customer.phone),
        city: text(customer.city),
        address: text(customer.address),
      },
      date: text(source.date, fallback.date),
      panels: text(source.panels, "6"),
      plans,
      rows,
      terms: Array.isArray(source.terms)
        ? source.terms.filter((t): t is string => typeof t === "string")
        : fallback.terms,
    },
    activePlan: 0,
    undo: null,
  };
}
const hasIndex = (items: unknown[], index: number) =>
  Number.isInteger(index) && index >= 0 && index < items.length;
/** One transition owns coordinated changes to plans, columns, selection and history. */
export function quotationReducer(
  state: QuotationState,
  action: QuotationAction,
): QuotationState {
  const { draft } = state;
  const change = (patch: Partial<Draft>): QuotationState => ({
    ...state,
    draft: { ...draft, ...patch },
  });
  switch (action.type) {
    case "presetLoaded":
      return {
        draft: createQuotation({
          ...action.content,
          customer: draft.customer,
          date: draft.date,
        }).draft,
        activePlan: 0,
        undo: null,
      };
    case "customerEdited":
      return change({
        customer: { ...draft.customer, [action.field]: action.value },
      });
    case "dateEdited":
      return change({ date: action.value });
    case "panelsEdited":
      return change({ panels: action.value });
    case "planSelected":
      return hasIndex(draft.plans, action.index)
        ? { ...state, activePlan: action.index }
        : state;
    case "planAdded":
      return {
        ...change({
          plans: [
            ...draft.plans,
            { name: "New plan", price: "0", service: "0", description: "" },
          ],
          rows: draft.rows.map((r) => [...r, ""]),
        }),
        activePlan: draft.plans.length,
        undo: null,
      };
    case "planDuplicated": {
      if (!hasIndex(draft.plans, action.index)) return state;
      const plan = draft.plans[action.index];
      return {
        ...change({
          plans: [...draft.plans, { ...plan, name: plan.name + " copy" }],
          rows: draft.rows.map((r) => [...r, r[action.index + 1]]),
        }),
        activePlan: draft.plans.length,
        undo: null,
      };
    }
    case "planRemoved": {
      if (draft.plans.length <= 1 || !hasIndex(draft.plans, action.index))
        return state;
      return {
        ...change({
          plans: draft.plans.filter((_, i) => i !== action.index),
          rows: draft.rows.map((r) =>
            r.filter((_, i) => i !== action.index + 1),
          ),
        }),
        activePlan: Math.max(0, action.index - 1),
        undo: {
          plans: draft.plans,
          rows: draft.rows,
          activePlan: state.activePlan,
        },
      };
    }
    case "planEdited":
      return hasIndex(draft.plans, action.index)
        ? {
            ...change({
              plans: draft.plans.map((p, i) =>
                i === action.index ? { ...p, [action.field]: action.value } : p,
              ),
            }),
            undo: null,
          }
        : state;
    case "fieldAdded":
      return {
        ...change({
          rows: [...draft.rows, ["New field", ...draft.plans.map(() => "")]],
        }),
        undo: null,
      };
    case "fieldRemoved":
      return hasIndex(draft.rows, action.index)
        ? {
            ...change({
              rows: draft.rows.filter((_, i) => i !== action.index),
            }),
            undo: {
              plans: draft.plans,
              rows: draft.rows,
              activePlan: state.activePlan,
            },
          }
        : state;
    case "fieldEdited":
      return hasIndex(draft.rows, action.row) &&
        hasIndex(draft.rows[action.row], action.column)
        ? {
            ...change({
              rows: draft.rows.map((r, i) =>
                i === action.row
                  ? r.map((v, j) => (j === action.column ? action.value : v))
                  : r,
              ),
            }),
            undo: null,
          }
        : state;
    case "termAdded":
      return change({ terms: [...draft.terms, ""] });
    case "termRemoved":
      return hasIndex(draft.terms, action.index)
        ? change({ terms: draft.terms.filter((_, i) => i !== action.index) })
        : state;
    case "termEdited":
      return hasIndex(draft.terms, action.index)
        ? change({
            terms: draft.terms.map((t, i) =>
              i === action.index ? action.value : t,
            ),
          })
        : state;
    case "termMoved": {
      const destination = action.index + action.direction;
      if (
        !hasIndex(draft.terms, action.index) ||
        !hasIndex(draft.terms, destination)
      )
        return state;
      const terms = [...draft.terms];
      [terms[action.index], terms[destination]] = [
        terms[destination],
        terms[action.index],
      ];
      return change({ terms });
    }
    case "undoRequested":
      return state.undo
        ? {
            ...state,
            draft: { ...draft, plans: state.undo.plans, rows: state.undo.rows },
            activePlan: state.undo.activePlan,
            undo: null,
          }
        : state;
    case "undoDismissed":
      return { ...state, undo: null };
    case "reset":
      return createQuotation({}, action.date);
  }
}
