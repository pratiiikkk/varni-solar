import {
  originalPlans,
  originalRows,
  originalTerms,
} from "../quotation/defaults.ts";
import type { QuotationPreset } from "./model.ts";

export function defaultPresets(): QuotationPreset[] {
  const create = (
    id: string,
    name: string,
    indexes: number[],
  ): QuotationPreset => ({
    id,
    name,
    content: {
      panels: "6",
      plans: indexes.map((i) => ({ ...originalPlans[i] })),
      rows: originalRows.map((row) => [
        row[0],
        ...indexes.map((i) => row[i + 1]),
      ]),
      terms: [...originalTerms],
    },
  });
  return [
    create("varni-default-surat", "Surat", [0, 1, 2]),
    create("varni-default-out-of-city", "Out of city", [1, 2]),
  ];
}
export function addMissingDefaults(
  presets: QuotationPreset[],
): QuotationPreset[] {
  const missing = defaultPresets().filter(
    (item) =>
      !presets.some(
        (p) =>
          p.id === item.id ||
          p.name.trim().toLocaleLowerCase() === item.name.toLocaleLowerCase(),
      ),
  );
  return [...missing, ...presets];
}
