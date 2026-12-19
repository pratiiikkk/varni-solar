import type { Customer, Draft } from "../quotation/state.ts";
import { today } from "../quotation/defaults.ts";
export type BillItem = { description: string; quantity: string; rate: string };
export type BillDraft = {
  number: string;
  date: string;
  customer: Customer;
  panels: string;
  items: BillItem[];
  discount: string;
  paid: string;
  paymentMethod: string;
  paymentReference: string;
  notes: string;
};
export type BillAction =
  | {
      type: "edited";
      field: Exclude<keyof BillDraft, "items" | "customer">;
      value: string;
    }
  | { type: "customerEdited"; field: keyof Customer; value: string }
  | { type: "itemAdded" }
  | { type: "itemRemoved"; index: number }
  | { type: "itemEdited"; index: number; field: keyof BillItem; value: string }
  | { type: "quotationCopied"; quotation: Draft; planIndex: number }
  | { type: "reset"; date?: string; number?: string };
const text = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;
const record = (value: unknown): Record<string, unknown> =>
  value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
export function createBill(
  value: unknown = {},
  date = today(),
  number = "VSC-" +
    date.replaceAll("-", "") +
    "-" +
    Date.now().toString().slice(-6),
): BillDraft {
  const v = record(value),
    c = record(v.customer);
  const items =
    Array.isArray(v.items) && v.items.length
      ? v.items.map((item) => {
          const i = record(item);
          return {
            description: text(i.description),
            quantity: text(i.quantity, "1"),
            rate: text(i.rate, "0"),
          };
        })
      : [
          {
            description: "Solar panel cleaning service",
            quantity: "1",
            rate: "0",
          },
        ];
  return {
    number: text(v.number, number),
    date: text(v.date, date),
    customer: {
      name: text(c.name),
      phone: text(c.phone),
      city: text(c.city),
      address: text(c.address),
    },
    panels: text(v.panels, "6"),
    items,
    discount: text(v.discount, "0"),
    paid: text(v.paid, "0"),
    paymentMethod: text(v.paymentMethod, "Cash"),
    paymentReference: text(v.paymentReference),
    notes: text(
      v.notes,
      "Thank you for choosing Varni Solar Cleaning Services.",
    ),
  };
}
export function billReducer(bill: BillDraft, action: BillAction): BillDraft {
  switch (action.type) {
    case "edited":
      return { ...bill, [action.field]: action.value };
    case "customerEdited":
      return {
        ...bill,
        customer: { ...bill.customer, [action.field]: action.value },
      };
    case "itemAdded":
      return {
        ...bill,
        items: [...bill.items, { description: "", quantity: "1", rate: "0" }],
      };
    case "itemRemoved":
      return bill.items.length > 1
        ? { ...bill, items: bill.items.filter((_, i) => i !== action.index) }
        : bill;
    case "itemEdited":
      return {
        ...bill,
        items: bill.items.map((item, i) =>
          i === action.index ? { ...item, [action.field]: action.value } : item,
        ),
      };
    case "quotationCopied": {
      const plan = action.quotation.plans[action.planIndex];
      if (!plan) return bill;
      const item = {
        description:
          plan.name +
          " solar cleaning system" +
          (action.quotation.panels.trim() ? " - " + action.quotation.panels + " panels" : ""),
        quantity: "1",
        rate: plan.price,
      };
      const blank =
        bill.items.length === 1 &&
        bill.items[0].rate === "0" &&
        bill.items[0].description === "Solar panel cleaning service";
      return {
        ...bill,
        customer: { ...action.quotation.customer },
        panels: action.quotation.panels,
        items: blank ? [item] : [...bill.items, item],
      };
    }
    case "reset":
      return createBill({}, action.date, action.number);
  }
}
function scaled(value: string, decimals: number) {
  const pattern = new RegExp("^\\d+(?:\\.\\d{1," + decimals + "})?$");
  if (!pattern.test(value)) return null;
  const [whole, fraction = ""] = value.split(".");
  const n =
    Number(whole) * 10 ** decimals + Number(fraction.padEnd(decimals, "0"));
  return Number.isSafeInteger(n) ? n : null;
}
export function calculateBill(bill: BillDraft) {
  const errors: string[] = [];
  const lines = bill.items.map((item, index) => {
    const quantity = scaled(item.quantity, 3),
      rate = scaled(item.rate, 2);
    if (quantity === null || quantity <= 0)
      errors.push(
        "Item " +
          (index + 1) +
          " needs a positive quantity with up to 3 decimal places.",
      );
    if (rate === null)
      errors.push(
        "Item " +
          (index + 1) +
          " needs a non-negative rate with up to 2 decimal places.",
      );
    const product = (quantity ?? 0) * (rate ?? 0);
    if (!Number.isSafeInteger(product))
      errors.push("Item " + (index + 1) + " amount is too large.");
    return Number.isSafeInteger(product) ? Math.round(product / 1000) : 0;
  });
  const subtotal = lines.reduce((a, b) => a + b, 0),
    discount = scaled(bill.discount, 2),
    paid = scaled(bill.paid, 2);
  if (!Number.isSafeInteger(subtotal))
    errors.push("The bill amount is too large.");
  if (discount === null)
    errors.push("Enter a valid discount with up to 2 decimal places.");
  if (paid === null)
    errors.push("Enter a valid paid amount with up to 2 decimal places.");
  if (discount !== null && discount > subtotal)
    errors.push("Discount cannot exceed the subtotal.");
  const total = Math.max(0, subtotal - (discount ?? 0)),
    balance = Math.max(0, total - (paid ?? 0)),
    credit = Math.max(0, (paid ?? 0) - total);
  return {
    lines,
    subtotal,
    discount: discount ?? 0,
    total,
    paid: paid ?? 0,
    balance,
    credit,
    errors,
    status:
      credit > 0
        ? "Overpaid"
        : balance === 0
          ? "Paid"
          : (paid ?? 0) > 0
            ? "Part paid"
            : "Unpaid",
  };
}
export function validateBill(bill: BillDraft) {
  const errors = [...calculateBill(bill).errors];
  if (!bill.number.trim()) errors.unshift("Enter a bill number.");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(bill.date) ||
    Number.isNaN(Date.parse(bill.date))
  )
    errors.push("Enter a valid bill date.");
  if (!bill.items.length || bill.items.some((item) => !item.description.trim()))
    errors.push("Enter a description for every item.");
  if (errors.length) throw Error(errors[0]);
}
export const billMoney = (paise: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    paise / 100,
  );
