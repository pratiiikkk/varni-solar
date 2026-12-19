import type { Dispatch } from "react";
import type { QuotationState, QuotationAction } from "../quotation/state";
export type EditorProps = {
  quotation: QuotationState;
  dispatch: Dispatch<QuotationAction>;
};
