import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import type { PDFPageProxy, RenderTask } from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
GlobalWorkerOptions.workerSrc = workerUrl;

type PageInfo = { page: PDFPageProxy; comparison: boolean };
export function PdfViewer({
  bytes,
  scale,
  onPageCount,
  onError,
}: {
  bytes: Uint8Array;
  scale: number;
  onPageCount: (count: number) => void;
  onError: (message: string) => void;
}) {
  const [pages, setPages] = useState<PageInfo[]>([]);
  const previousHeights = useRef<number[]>([]);
  if (pages.length)
    previousHeights.current = pages.map(
      ({ page }) => page.getViewport({ scale: 1 }).height,
    );
  const reservedHeight =
    previousHeights.current.reduce(
      (height, pageHeight) => height + pageHeight * scale,
      0,
    ) +
    Math.max(0, previousHeights.current.length - 1) * 28 +
    24;
  useEffect(() => {
    let cancelled = false;
    // PDF.js transfers its input buffer. Never hand it the shared export bytes.
    const task = getDocument({ data: bytes.slice(), useWasm: false });
    setPages([]);
    task.promise
      .then(async (loaded) => {
        const infos: PageInfo[] = [];
        for (let number = 1; number <= loaded.numPages; number++) {
          if (cancelled) return;
          const page = await loaded.getPage(number),
            text = await page.getTextContent();
          infos.push({
            page,
            comparison: text.items.some(
              (item) => "str" in item && item.str.includes("Plan comparison"),
            ),
          });
        }
        if (!cancelled) {
          setPages(infos);
          onPageCount(loaded.numPages);
        }
      })
      .catch((error) => {
        if (!cancelled)
          onError(
            error instanceof Error
              ? error.message
              : "The PDF preview could not be displayed.",
          );
      });
    return () => {
      cancelled = true;
      void task.destroy();
    };
  }, [bytes, onPageCount, onError]);
  return (
    <div
      className="native-pdf-pages"
      style={{ minHeight: pages.length ? undefined : reservedHeight }}
    >
      {pages.map(({ page, comparison }) => (
        <PdfPage
          key={page.pageNumber}
          page={page}
          comparison={comparison}
          scale={scale}
          onError={onError}
        />
      ))}
    </div>
  );
}
function PdfPage({
  page,
  comparison,
  scale,
  onError,
}: {
  page: PDFPageProxy;
  comparison: boolean;
  scale: number;
  onError: (message: string) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    let task: RenderTask | undefined,
      cancelled = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting) || task) return;
        const viewport = page.getViewport({ scale }),
          ratio = Math.min(window.devicePixelRatio || 1, 2);
        const context = element.getContext("2d");
        if (!context) {
          onError("The PDF preview canvas is unavailable.");
          return;
        }
        element.width = Math.ceil(viewport.width * ratio);
        element.height = Math.ceil(viewport.height * ratio);
        element.dataset.rendered = "false";
        task = page.render({
          canvasContext: context,
          canvas: element,
          viewport,
          transform: ratio === 1 ? undefined : [ratio, 0, 0, ratio, 0, 0],
        });
        task.promise
          .then(() => {
            if (!cancelled) element.dataset.rendered = "true";
          })
          .catch((error) => {
            if (!cancelled && error?.name !== "RenderingCancelledException")
              onError("The PDF page could not be displayed.");
          });
      },
      { rootMargin: "800px" },
    );
    observer.observe(element);
    return () => {
      cancelled = true;
      observer.disconnect();
      task?.cancel();
    };
  }, [page, scale, onError]);
  const viewport = page.getViewport({ scale });
  return (
    <figure
      className="native-pdf-page"
      data-kind={comparison ? "comparison" : "document"}
      data-page-number={page.pageNumber}
      style={{ width: viewport.width, height: viewport.height }}
    >
      <canvas
        ref={canvas}
        style={{ width: viewport.width, height: viewport.height }}
        role="img"
        aria-label={"PDF page " + page.pageNumber}
      />
      <figcaption className="sr-only">
        Page {page.pageNumber} of the generated quotation PDF
      </figcaption>
    </figure>
  );
}
