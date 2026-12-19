import type { Draft, Plan } from "../quotation/state.ts";
export type DocumentPage =
  | {
      kind: "plans";
      plans: (Plan & { index: number })[];
      terms: string[];
      number: number;
    }
  | { kind: "terms"; terms: string[]; start: number; number: number }
  | {
      kind: "comparison";
      plans: (Plan & { index: number })[];
      rows: string[][];
      number: number;
    };
export function split<T>(items: T[], size: number): T[][] {
  return Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
    items.slice(i * size, (i + 1) * size),
  );
}
export function planDocument(draft: Draft): DocumentPage[] {
  const groups = split(
    draft.plans.map((p, index) => ({ ...p, index })),
    3,
  );
  const pages: DocumentPage[] = groups.map((plans, i) => ({
    kind: "plans",
    plans,
    terms: i === 0 ? draft.terms.slice(0, 4) : [],
    number: i + 1,
  }));
  split(draft.terms.slice(4), 8).forEach((terms, i) =>
    pages.push({ kind: "terms", terms, start: 5 + i * 8, number: i + 1 }),
  );
  const rows = [
    ...draft.rows,
    [
      "Free service",
      ...draft.plans.map((p) =>
        p.service.trim() === "0" ? "None" : p.service,
      ),
    ],
  ];
  groups.forEach((plans) =>
    split(rows, 13).forEach((rows) =>
      pages.push({ kind: "comparison", plans, rows, number: pages.length + 1 }),
    ),
  );
  return pages;
}
