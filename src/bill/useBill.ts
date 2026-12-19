import { useEffect, useReducer } from "react";
import { billReducer, createBill } from "./state";
export function useBill(onError: (message: string) => void) {
  const [bill, dispatch] = useReducer(billReducer, undefined, () => {
    try {
      return createBill(
        JSON.parse(localStorage.getItem("varni-bill-v1") || "null"),
      );
    } catch {
      return createBill();
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("varni-bill-v1", JSON.stringify(bill));
    } catch {
      onError(
        "This browser could not save your bill. Check available storage.",
      );
    }
  }, [bill, onError]);
  return { bill, dispatch };
}
