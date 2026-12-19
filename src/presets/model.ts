import { createQuotation } from "../quotation/state.ts";
import type { Draft } from "../quotation/state.ts";
export type PresetContent = Pick<Draft, "panels" | "plans" | "rows" | "terms">;
export type QuotationPreset = {
  id: string;
  name: string;
  content: PresetContent;
};
export function capturePreset(draft: Draft): PresetContent {
  return structuredClone({
    panels: draft.panels,
    plans: draft.plans,
    rows: draft.rows,
    terms: draft.terms,
  });
}
export function decodePresets(value: unknown): QuotationPreset[] {
  if (!Array.isArray(value)) return [];
  const ids = new Set<string>();
  return value.flatMap((v) => {
    if (
      !v ||
      typeof v !== "object" ||
      typeof v.id !== "string" ||
      !v.id ||
      ids.has(v.id) ||
      typeof v.name !== "string" ||
      !v.name.trim() ||
      !v.content ||
      !Array.isArray(v.content.plans) ||
      !v.content.plans.length
    )
      return [];
    ids.add(v.id);
    return [
      {
        id: v.id,
        name: v.name.trim(),
        content: capturePreset(createQuotation(v.content).draft),
      },
    ];
  });
}
export function checkedName(
  name: string,
  presets: QuotationPreset[],
  exceptId?: string,
) {
  const clean = name.trim();
  if (!clean) throw Error("Enter a name for your preset.");
  if (
    presets.some(
      (p) =>
        p.id !== exceptId &&
        p.name.toLocaleLowerCase() === clean.toLocaleLowerCase(),
    )
  )
    throw Error("A preset with that name already exists. Choose another name.");
  return clean;
}
