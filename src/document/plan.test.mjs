import { test } from "node:test";
import assert from "node:assert/strict";
import { createQuotation, quotationReducer } from "../quotation/state.ts";
import { planDocument } from "./plan.ts";
test("default document has pricing then comparison without free service", () => {
  const d = createQuotation().draft,
    p = planDocument(d);
  assert.deepEqual(
    p.map((p) => p.kind),
    ["plans", "comparison"],
  );
  assert.equal(p[1].rows.length, 12);
  assert.deepEqual(p[1].rows, d.rows);
  assert.equal(p[1].rows.some((row) => row[0] === "Free service"), false);
  const restored = createQuotation({ ...d, plans: d.plans.map((plan) => ({ ...plan, service: "1 year" })) });
  assert.equal("service" in restored.draft.plans[0], false);
});
test("fourth plan adds a pricing page and a separate comparison group", () => {
  const d = quotationReducer(createQuotation(), { type: "planAdded" }).draft,
    p = planDocument(d);
  assert.deepEqual(
    p.map((p) => p.kind),
    ["plans", "plans", "comparison", "comparison"],
  );
  assert.equal(p[1].plans[0].index, 3);
  assert.equal(p[3].plans[0].index, 3);
});
test("field and term overflow create ordered continuation pages without mutating the draft", () => {
  let q = createQuotation();
  q = quotationReducer(q, { type: "fieldAdded" });
  q = quotationReducer(q, { type: "fieldAdded" });
  q.draft.terms.push(...Array(9).fill("Additional term"));
  const before = JSON.stringify(q.draft),
    p = planDocument(q.draft);
  assert.deepEqual(
    p.map((p) => p.kind),
    ["plans", "terms", "terms", "comparison", "comparison"],
  );
  assert.equal(p[1].start, 5);
  assert.equal(p[2].start, 13);
  assert.equal(p[4].rows.length, 1);
  assert.equal(JSON.stringify(q.draft), before);
});
