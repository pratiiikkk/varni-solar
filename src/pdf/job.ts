import type { BillDraft } from "../bill/state.ts";
import type { Draft } from "../quotation/state.ts";
export type PdfSource = {
  draft: Draft;
  bill?: BillDraft;
  brand: {
    name: string;
    phone: string;
    email: string;
    address: string;
    logo: string;
    banner: string;
  };
};
export type PdfRenderer = (source: PdfSource) => Promise<Uint8Array>;

/** Preview and download share one immutable source and one rendering promise. */
export function createPdfJob(input: PdfSource, render: PdfRenderer) {
  const source = structuredClone(input);
  let pending: Promise<Uint8Array> | undefined;
  return {
    source,
    getBytes() {
      return (pending ??= Promise.resolve()
        .then(() => render(source))
        .catch((error) => {
          pending = undefined;
          throw error;
        }));
    },
  };
}
