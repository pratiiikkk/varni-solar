import { useEffect } from "react";
export function ResetDialog({
  open,
  documentType = "quotation",
  onClose,
  onConfirm,
}: {
  open: boolean;
  documentType?: "quotation" | "bill";
  onClose: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab") {
        const buttons = [
          ...document.querySelectorAll<HTMLButtonElement>(
            ".reset-dialog button",
          ),
        ];
        const first = buttons[0],
          last = buttons[buttons.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", handler);
    return () => {
      document.removeEventListener("keydown", handler);
      previous?.focus();
    };
  }, [open]);
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={() => onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="reset-title"
        className="reset-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="reset-title">Start a new {documentType}?</h2>
        <p>
          {documentType === "bill"
            ? "This clears the current bill and payment details. Your quotation and branding stay saved."
            : "This clears your current customer, plans and terms. Your business branding stays saved."}
        </p>
        <div className="flex justify-end gap-2 mt-6">
          <button autoFocus onClick={() => onClose()}>
            Keep editing
          </button>
          <button className="btn-primary" onClick={onConfirm}>
            Start new {documentType}
          </button>
        </div>
      </div>
    </div>
  );
}
