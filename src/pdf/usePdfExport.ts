import { useEffect, useMemo, useRef, useState } from "react";
import type { BillDraft } from "../bill/state";
import type { Draft } from "../quotation/state";
import type { Brand } from "../branding/useBranding";
import { createPdfJob } from "./job";
import type { PdfSource } from "./job";

// Keep the renderer's initialization and theme work serial across revisions.
let queue: Promise<unknown> = Promise.resolve();
function render(source: PdfSource): Promise<Uint8Array> {
  const next = queue
    .catch(() => {})
    .then(async () => {
      const { renderQuotation } = await import("./render");
      return renderQuotation(source.draft, source.brand, source.bill);
    });
  queue = next;
  return next;
}
const errorMessage = (error: unknown) =>
  error instanceof Error
    ? error.message
    : "PDF could not be generated. Please try again.";
export function usePdfExport(
  draft: Draft,
  brand: Brand,
  onError: (message: string) => void,
  bill?: BillDraft,
) {
  const job = useMemo(
    () => createPdfJob({ draft, brand, bill }, render),
    [draft, brand, bill],
  );
  const latest = useRef(job);
  latest.current = job;
  const [artifact, setArtifact] = useState<{
    job: typeof job;
    bytes: Uint8Array;
  } | null>(null);
  const [failure, setFailure] = useState<{
    job: typeof job;
    message: string;
  } | null>(null);
  const [attempt, retry] = useState(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(() => {
      job
        .getBytes()
        .then((bytes) => {
          if (!cancelled) {
            setArtifact({ job, bytes });
            setFailure(null);
          }
        })
        .catch((error) => {
          if (!cancelled) setFailure({ job, message: errorMessage(error) });
        });
    }, 350);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [job, attempt]);
  async function download() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    onError("");
    try {
      const bytes = await job.getBytes();
      if (latest.current !== job) {
        onError(
          "The document changed while generating. Download again to use the latest version.",
        );
        return;
      }
      setArtifact({ job, bytes });
      setFailure(null);
      const url = URL.createObjectURL(
        new Blob([new Uint8Array(bytes)], { type: "application/pdf" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = job.source.bill
        ? "Varni-Bill-" +
          job.source.bill.number.replace(/[^a-z0-9-]/gi, "-") +
          ".pdf"
        : "Varni-Solar-" +
          (job.source.draft.customer.name || "Quotation").replace(
            /[^a-z0-9-]/gi,
            "-",
          ) +
          "-" +
          job.source.draft.panels +
          "-Panels.pdf";
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      const message = errorMessage(error);
      setFailure({ job, message });
      onError(message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return {
    download,
    busy,
    bytes: artifact?.bytes ?? null,
    updating: artifact?.job !== job && failure?.job !== job,
    error: failure?.job === job ? failure.message : null,
    retry: () => {
      setFailure(null);
      retry((n) => n + 1);
    },
  };
}
