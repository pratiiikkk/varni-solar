import { init, renderDocument } from "@formepdf/core/worker";
import wasmUrl from "@formepdf/core/pkg-web/forme_bg.wasm?url";
import { BillDocument } from "../bill/BillDocument";
import { validateBill } from "../bill/state";
import type { BillDraft } from "../bill/state";
import { QuotationDocument } from "./QuotationDocument";
import type { Draft } from "../quotation/state";
import type { Brand } from "../branding/useBranding";

export function validateQuotation(draft: Draft) {
  if (
    !draft.date ||
    !Number.isInteger(Number(draft.panels)) ||
    Number(draft.panels) < 1 ||
    draft.plans.some(
      (p) =>
        !p.name.trim() ||
        !p.price ||
        !Number.isFinite(Number(p.price)) ||
        Number(p.price) < 0,
    )
  )
    throw new Error(
      "Enter a date, a positive whole panel count, and valid plan names and prices.",
    );
}
import { loadFonts, prepareBrand, loadBillStamp } from "./assets";
let engine: Promise<void> | undefined;
function loadEngine() {
  return (engine ??= fetch(wasmUrl)
    .then((r) => {
      if (!r.ok) throw Error("PDF renderer could not be loaded.");
      return r.arrayBuffer();
    })
    .then(WebAssembly.compile)
    .then(init)
    .catch((error) => {
      engine = undefined;
      throw error;
    }));
}
export async function renderQuotation(
  draft: Draft,
  brand: Brand,
  bill?: BillDraft,
) {
  if (bill) validateBill(bill);
  else validateQuotation(draft);
  const [fonts, preparedBrand, stamp] = await Promise.all([
    loadFonts(),
    prepareBrand(brand),
    bill ? loadBillStamp() : Promise.resolve(undefined),
    loadEngine(),
  ]);
  return renderDocument(
    bill ? (
      <BillDocument
        bill={bill}
        brand={preparedBrand}
        fonts={fonts}
        stamp={stamp}
      />
    ) : (
      <QuotationDocument draft={draft} brand={preparedBrand} fonts={fonts} />
    ),
  );
}
