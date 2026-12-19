import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createBill,
  billReducer,
  calculateBill,
  validateBill,
} from "./state.ts";
import { createQuotation } from "../quotation/state.ts";
const fresh = () => createBill({}, "2026-12-19", "VSC-001");
test("bill totals round lines in paise and apply discount and payments", () => {
  const b = fresh();
  b.items = [
    { description: "Cleaning", quantity: "2", rate: "1250.25" },
    { description: "Materials", quantity: "1.5", rate: "100.10" },
  ];
  b.discount = "50.65";
  b.paid = "1000";
  const t = calculateBill(b);
  assert.deepEqual(t.lines, [250050, 15015]);
  assert.equal(t.subtotal, 265065);
  assert.equal(t.total, 260000);
  assert.equal(t.balance, 160000);
  assert.equal(t.status, "Part paid");
  assert.deepEqual(t.errors, []);
});
test("fractional quantities round each item to the nearest paise", () => {
  const b = fresh();
  b.items = [{ description: "Work", quantity: ".001", rate: "5" }];
  assert.ok(calculateBill(b).errors.length);
  b.items[0].quantity = "0.001";
  assert.equal(calculateBill(b).lines[0], 1);
});
test("overpayment is reported as credit instead of negative balance", () => {
  const b = fresh();
  b.items[0].rate = "100";
  b.paid = "120";
  const t = calculateBill(b);
  assert.equal(t.balance, 0);
  assert.equal(t.credit, 2000);
  assert.equal(t.status, "Overpaid");
  b.paid = "100";
  assert.equal(calculateBill(b).status, "Paid");
  b.paid = "0";
  assert.equal(calculateBill(b).status, "Unpaid");
});
test("invalid amounts and excessive discounts prevent export", () => {
  for (const change of [
    { discount: "-1" },
    { paid: "NaN" },
    { discount: "1.234" },
    { discount: "100" },
  ])
    assert.throws(() => validateBill({ ...fresh(), ...change }));
  for (const quantity of ["0", "-2", "1.0001", "Infinity"]) {
    const b = fresh();
    b.items[0].quantity = quantity;
    assert.throws(() => validateBill(b));
  }
  const b = fresh();
  b.items[0].description = "";
  assert.throws(() => validateBill(b));
  b.items[0].description = "Work";
  b.number = "";
  assert.throws(() => validateBill(b));
});
test("bill item editing and removal preserve at least one row", () => {
  let b = fresh();
  assert.equal(billReducer(b, { type: "itemRemoved", index: 0 }), b);
  b = billReducer(b, { type: "itemAdded" });
  b = billReducer(b, {
    type: "itemEdited",
    index: 1,
    field: "description",
    value: "Additional work",
  });
  assert.equal(b.items[1].description, "Additional work");
  b = billReducer(b, { type: "itemRemoved", index: 0 });
  assert.equal(b.items.length, 1);
  assert.equal(b.items[0].description, "Additional work");
});
test("quotation import copies customer and one plan without changing quotation", () => {
  const quotation = createQuotation().draft;
  quotation.customer.name = "Patel";
  const before = JSON.stringify(quotation);
  let b = billReducer(fresh(), {
    type: "quotationCopied",
    quotation,
    planIndex: 1,
  });
  assert.equal(b.items.length, 1);
  assert.equal(b.items[0].rate, quotation.plans[1].price);
  assert.equal(b.customer.name, "Patel");
  b = billReducer(b, { type: "quotationCopied", quotation, planIndex: 0 });
  assert.equal(b.items.length, 2);
  assert.equal(JSON.stringify(quotation), before);
  b.customer.name = "Changed";
  assert.equal(quotation.customer.name, "Patel");
});
test("saved bill round-trips and reset does not touch quotation", () => {
  const b = fresh();
  b.customer.name = "A";
  b.items[0].rate = "1200";
  b.paid = "500";
  b.notes = "ગુજરાતી";
  assert.deepEqual(createBill(JSON.parse(JSON.stringify(b))), b);
  const reset = billReducer(b, {
    type: "reset",
    date: "2026-12-20",
    number: "VSC-002",
  });
  assert.equal(reset.number, "VSC-002");
  assert.equal(reset.customer.name, "");
  assert.equal(reset.paid, "0");
  const malformed = createBill({ items: [], customer: null, paid: 17 });
  assert.equal(malformed.items.length, 1);
  assert.equal(malformed.paid, "0");
  assert.doesNotThrow(() => validateBill(malformed));
});
