import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { FileText, Minus, Plus, Loader2, RefreshCw } from "lucide-react";
const PdfViewer = lazy(() =>
  import("./PdfViewer").then((module) => ({ default: module.PdfViewer })),
);
export function QuotationPreview({
  bytes,
  updating,
  error,
  retry,
  mobile,
  tab,
}: {
  bytes: Uint8Array | null;
  updating: boolean;
  error: string | null;
  retry: () => void;
  mobile: boolean;
  tab: string;
}) {
  const [zoom, setZoom] = useState(0),
    [fitScale, setFitScale] = useState(0.75),
    [pageCount, setPageCount] = useState(0);
  const [viewerError, setViewerError] = useState<string | null>(null),
    [viewerAttempt, setViewerAttempt] = useState(0);
  const previewRef = useRef<HTMLDivElement>(null);
  const pendingNavigation = useRef(true);
  useEffect(() => {
    pendingNavigation.current = true;
  }, [tab, mobile]);
  const reportError = useCallback(
    (message: string) => setViewerError(message),
    [],
  );
  useEffect(() => {
    setViewerError(null);
  }, [bytes]);
  useEffect(() => {
    const el = previewRef.current;
    if (!el) return;
    const observer = new ResizeObserver(() =>
      setFitScale(Math.max(0.2, Math.min(1.5, (el.clientWidth - 48) / 595.28))),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const scroller = previewRef.current;
    if (!scroller || !pageCount || !pendingNavigation.current) return;
    const target = scroller.querySelector(
      tab === "Comparison" ? '[data-kind="comparison"]' : ".native-pdf-page",
    );
    if (target) {
      pendingNavigation.current = false;
      scroller.scrollTop +=
        target.getBoundingClientRect().top -
        scroller.getBoundingClientRect().top -
        24;
    }
  }, [tab, mobile, pageCount, bytes]);
  const message = error || viewerError;
  return (
    <section className={"preview " + (!mobile ? "mobile-hidden" : "")}>
      <div className="preview-toolbar">
        <span className="flex items-center gap-2">
          <FileText size={15} />
          PDF preview
          <span className="preview-count">
            {updating
              ? "Updating…"
              : pageCount
                ? pageCount + " pages"
                : "Preparing…"}
          </span>
        </span>
        <div className="flex items-center gap-1">
          <button
            title="Zoom out"
            aria-label="Zoom out"
            onClick={() => setZoom(Math.max(0.25, (zoom || fitScale) - 0.1))}
          >
            <Minus size={15} />
          </button>
          <button title="Fit page width" onClick={() => setZoom(0)}>
            {zoom ? Math.round(zoom * 100) + "%" : "Fit width"}
          </button>
          <button
            title="Zoom in"
            aria-label="Zoom in"
            onClick={() => setZoom(Math.min(2, (zoom || fitScale) + 0.1))}
          >
            <Plus size={15} />
          </button>
        </div>
      </div>
      <div className="preview-scroll" ref={previewRef} aria-busy={updating}>
        {message ? (
          <div className="pdf-preview-message" role="alert">
            <FileText size={24} />
            <p>{message}</p>
            <button
              onClick={() => {
                setViewerError(null);
                setViewerAttempt((n) => n + 1);
                retry();
              }}
            >
              <RefreshCw size={15} />
              Retry preview
            </button>
          </div>
        ) : bytes ? (
          <Suspense fallback={<Loading />}>
            <PdfViewer
              key={viewerAttempt}
              bytes={bytes}
              scale={zoom || fitScale}
              onPageCount={setPageCount}
              onError={reportError}
            />
          </Suspense>
        ) : (
          <Loading />
        )}
      </div>
    </section>
  );
}
function Loading() {
  return (
    <div className="pdf-preview-message" role="status">
      <Loader2 size={24} className="animate-spin" />
      <p>Preparing your PDF preview…</p>
    </div>
  );
}
