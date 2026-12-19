import { test } from "node:test";
import assert from "node:assert/strict";
import { capturePreset, decodePresets, checkedName } from "./model.ts";
import { createQuotation, quotationReducer } from "../quotation/state.ts";
test("presets contain quotation settings without customer or date", () => {
  const q = createQuotation().draft;
  q.customer.name = "Private customer";
  const p = capturePreset(q);
  assert.deepEqual(Object.keys(p).sort(), ["panels", "plans", "rows", "terms"]);
  q.plans[0].price = "999";
  assert.equal(p.plans[0].price, "14511.64");
});
test("loading replaces settings and clears selection and undo while preserving customer and date", () => {
  let q = createQuotation();
  q = quotationReducer(q, { type: "planRemoved", index: 1 });
  q.draft.customer.name = "Current customer";
  q.draft.date = "2026-12-01";
  const other = createQuotation().draft;
  other.panels = "12";
  other.plans[0].price = "22000";
  other.rows[0][1] = "Custom warranty";
  other.terms = ["Custom term"];
  const content = capturePreset(other);
  const next = quotationReducer(q, { type: "presetLoaded", content });
  assert.equal(next.draft.customer.name, "Current customer");
  assert.equal(next.draft.date, "2026-12-01");
  assert.equal(next.draft.panels, "12");
  assert.equal(next.draft.plans[0].price, "22000");
  assert.equal(next.draft.rows[0][1], "Custom warranty");
  assert.deepEqual(next.draft.terms, ["Custom term"]);
  assert.equal(next.undo, null);
  assert.equal(next.activePlan, 0);
  content.plans[0].name = "Changed after loading";
  assert.equal(next.draft.plans[0].name, "Premium");
});
test("multiple presets round-trip through browser JSON format", () => {
  const content = capturePreset(createQuotation().draft);
  const list = [
    { id: "a", name: "Six panels", content },
    { id: "b", name: "Twelve panels", content: { ...content, panels: "12" } },
  ];
  assert.deepEqual(decodePresets(JSON.parse(JSON.stringify(list))), list);
});
test("decode rejects invalid entries and normalizes saved plan columns", () => {
  const content = capturePreset(createQuotation().draft);
  const presets = decodePresets([
    null,
    { id: "x", name: "valid", content: { ...content, rows: [["Short"]] } },
    { id: "x", name: "duplicate", content },
    { id: "y", name: "empty", content: { plans: [] } },
  ]);
  assert.equal(presets.length, 1);
  assert.equal(presets[0].content.rows[0].length, 4);
  assert.deepEqual(decodePresets({}), []);
});
test("preset names cannot be blank or duplicate ignoring case and spaces", () => {
  const list = [
    {
      id: "a",
      name: "Six panels",
      content: capturePreset(createQuotation().draft),
    },
  ];
  assert.throws(() => checkedName(" ", list));
  assert.throws(() => checkedName(" SIX PANELS ", list));
  assert.equal(checkedName(" Six panels ", list, "a"), "Six panels");
  assert.equal(checkedName(" New ", list), "New");
});

test("default Surat has all three plans and Out of city has only Eco and Medium", async () => {
  const { defaultPresets } = await import("./defaults.ts");
  const [surat, outside] = defaultPresets();
  assert.equal(surat.name, "Surat");
  assert.deepEqual(
    surat.content.plans.map((p) => p.name),
    ["Premium", "Eco", "Medium"],
  );
  assert.equal(outside.name, "Out of city");
  assert.deepEqual(
    outside.content.plans.map((p) => p.name),
    ["Eco", "Medium"],
  );
  assert.deepEqual(
    outside.content.plans.map((p) => p.price),
    ["12116.24", "10499.64"],
  );
  assert.deepEqual(outside.content.rows[0], [
    "360° sprinkler guarantee",
    "1 year",
    "3 months",
  ]);
  assert.deepEqual(outside.content.rows[4], [
    "Pump material",
    "Copper",
    "Aluminum",
  ]);
  assert.ok(outside.content.rows.every((row) => row.length === 3));
  const state = quotationReducer(createQuotation(), {
    type: "presetLoaded",
    content: outside.content,
  });
  assert.equal(state.draft.plans.length, 2);
  assert.ok(state.draft.rows.every((row) => row.length === 3));
});
test("seeding preserves custom presets, avoids matching-name duplicates and owns its data", async () => {
  const { addMissingDefaults, defaultPresets } = await import("./defaults.ts");
  const custom = {
    id: "custom",
    name: "My package",
    content: capturePreset(createQuotation().draft),
  };
  const seeded = addMissingDefaults([custom]);
  assert.equal(seeded.length, 3);
  assert.equal(seeded[2], custom);
  assert.equal(addMissingDefaults(seeded).length, 3);
  const existing = { ...custom, name: " SURAT " };
  assert.equal(
    addMissingDefaults([existing]).filter(
      (p) => p.name.trim().toLowerCase() === "surat",
    ).length,
    1,
  );
  const defaults = defaultPresets();
  defaults[0].content.plans[0].name = "Edited";
  assert.equal(defaultPresets()[0].content.plans[0].name, "Premium");
});
