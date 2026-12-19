import { useState } from "react";
import {
  Check,
  Plus,
  Download,
  Loader2,
  PenLine,
  Eye,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  Receipt,
  List,
  Wallet,
  Palette,
} from "lucide-react";
import { useBill } from "../bill/useBill";
import { BillEditor } from "../bill/BillEditor";
import { PresetManager } from "../presets/PresetManager";
import { useQuotation } from "../quotation/useQuotation";
import { useBranding } from "../branding/useBranding";
import { usePdfExport } from "../pdf/usePdfExport";
import { QuotationPreview } from "../document/QuotationPreview";
import { steps } from "./navigation";
import { ResetDialog } from "./ResetDialog";
import { DetailsEditor } from "../editor/DetailsEditor";
import { PlansEditor } from "../editor/PlansEditor";
import { ComparisonEditor } from "../editor/ComparisonEditor";
import { TermsEditor } from "../editor/TermsEditor";
import { BrandingEditor } from "../editor/BrandingEditor";
export function App() {
  const [tab, S] = useState("Details");
  const [billTab, setBillTab] = useState("Details");
  const [mode, setMode] = useState<"quotation" | "bill">(() => {
    try {
      return localStorage.getItem("varni-document-mode") === "bill"
        ? "bill"
        : "quotation";
    } catch {
      return "quotation";
    }
  });
  const currentTab = mode === "bill" ? billTab : tab;
  const currentSteps =
    mode === "bill"
      ? [
          {
            name: "Details",
            label: "Bill details",
            icon: Receipt,
            help: "Bill number, date and customer.",
          },
          {
            name: "Items",
            label: "Items & charges",
            icon: List,
            help: "Add services, quantities and unit rates.",
          },
          {
            name: "Payment",
            label: "Payment",
            icon: Wallet,
            help: "Discount, amount paid and balance due.",
          },
          {
            name: "Branding",
            label: "Business settings",
            icon: Palette,
            help: "Your identity on every document.",
          },
        ]
      : steps;
  const [mobile, M] = useState(false);
  const [notice, F] = useState("");
  const { state: quotation, dispatch } = useQuotation(F);
  const { undo: deleteUndo } = quotation;
  const { bill, dispatch: billDispatch } = useBill(F);
  const [resetOpen, RO] = useState(false);
  const branding = useBranding(F);
  const { brand } = branding;
  const { download, busy, bytes, updating, error, retry } = usePdfExport(
    quotation.draft,
    brand,
    F,
    mode === "bill" ? bill : undefined,
  );
  function reset() {
    RO(false);
    if (mode === "bill") {
      billDispatch({ type: "reset" });
      setBillTab("Details");
    } else {
      dispatch({ type: "reset" });
      S("Details");
    }
    F("");
  }
  const stepIndex = currentSteps.findIndex((t) => t.name === currentTab);
  function navigate(t: string) {
    if (mode === "bill") setBillTab(t);
    else S(t);
    document.querySelector(".editor-scroll")?.scrollTo({ top: 0 });
  }
  return (
    <>
      <header className="studio-header flex items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 lg:px-7">
        <div className="flex min-w-0 items-center gap-3 text-slate-900">
          <img
            className="h-11 w-12 shrink-0 object-contain sm:w-14"
            src={brand.logo}
            alt={brand.name + " logo"}
          />
          <span className="hidden max-w-52 truncate text-sm font-semibold leading-5 text-slate-800 lg:block">
            {brand.name}
          </span>
          <div className="relative min-w-0 sm:border-l sm:border-slate-200 sm:pl-4">
            <label className="sr-only" htmlFor="document-type">
              Document type
            </label>
            <select
              id="document-type"
              value={mode}
              onChange={(e) => {
                const value = e.target.value as "quotation" | "bill";
                setMode(value);
                M(false);
                F("");
                try {
                  localStorage.setItem("varni-document-mode", value);
                } catch {}
              }}
              className="h-10 w-28 cursor-pointer appearance-none rounded-lg border border-slate-200 bg-slate-50 py-2 pl-3 pr-9 text-sm font-semibold text-slate-900 transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-36"
            >
              <option value="quotation">Quotation</option>
              <option value="bill">Bill</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              size={16}
              className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
          </div>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-1.5 text-xs text-slate-500 md:flex">
            <Check size={14} className="text-emerald-600" />
            Saved on this device
          </span>
          <button
            className="btn-quiet"
            onClick={() => RO(true)}
            aria-label={"New " + mode}
          >
            <Plus size={16} />
            <span className="hidden sm:inline">New {mode}</span>
          </button>
          <button
            className="btn-primary"
            onClick={download}
            disabled={busy}
            aria-label="Download PDF"
          >
            {busy ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Download size={16} />
            )}
            <span>
              {busy ? (
                "Generating…"
              ) : (
                <>
                  <span className="hidden sm:inline">Download PDF</span>
                  <span className="sm:hidden">PDF</span>
                </>
              )}
            </span>
          </button>
        </div>
      </header>
      <div className="mobile-switch">
        <button onClick={() => M(false)} className={!mobile ? "selected" : ""}>
          <PenLine size={16} />
          Edit {mode}
        </button>
        <button onClick={() => M(true)} className={mobile ? "selected" : ""}>
          <Eye size={16} />
          PDF preview
        </button>
      </div>
      <div className="studio-layout">
        <nav
          className={"workflow " + (mobile ? "mobile-hidden" : "")}
          aria-label="Document sections"
        >
          <div className="mb-5 hidden px-3 text-[11px] font-semibold uppercase tracking-widest text-slate-400 lg:block">
            Your {mode}
          </div>
          {currentSteps.map((t, i) => {
            const Icon = t.icon;
            return (
              <button
                key={t.name}
                aria-label={t.label}
                title={t.label}
                aria-current={currentTab === t.name ? "step" : undefined}
                className={
                  "workflow-item " + (currentTab === t.name ? "selected" : "")
                }
                onClick={() => navigate(t.name)}
              >
                <Icon size={18} />
                <span>{t.label}</span>
                <ChevronRight size={14} className="ml-auto hidden lg:block" />
              </button>
            );
          })}
        </nav>
        <section className={"edit-pane " + (mobile ? "mobile-hidden" : "")}>
          <div className="editor-heading">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">
                {mode === "bill" ? "Bill" : "Quotation"} editor
              </span>
              <span className="text-xs font-medium text-slate-400">
                {stepIndex + 1} / {currentSteps.length}
              </span>
            </div>
            <h1>{currentSteps[stepIndex].label}</h1>
            <p>{currentSteps[stepIndex].help}</p>
          </div>
          <div className="editor-scroll">
            <div className="editor">
              {mode === "quotation" &&
                (tab === "Details" || tab === "Plans") && (
                  <PresetManager draft={quotation.draft} dispatch={dispatch} />
                )}
              {mode === "quotation" && tab === "Details" && (
                <DetailsEditor quotation={quotation} dispatch={dispatch} />
              )}
              {mode === "quotation" && tab === "Plans" && (
                <PlansEditor quotation={quotation} dispatch={dispatch} />
              )}
              {mode === "quotation" && tab === "Comparison" && (
                <ComparisonEditor quotation={quotation} dispatch={dispatch} />
              )}
              {mode === "quotation" && tab === "Terms" && (
                <TermsEditor quotation={quotation} dispatch={dispatch} />
              )}
              {mode === "bill" && currentTab !== "Branding" && (
                <BillEditor
                  section={currentTab}
                  bill={bill}
                  dispatch={billDispatch}
                  quotation={quotation.draft}
                />
              )}
              {currentTab === "Branding" && <BrandingEditor {...branding} />}
            </div>
          </div>
          <div className="editor-bottom">
            <button
              onClick={() =>
                navigate(currentSteps[Math.max(0, stepIndex - 1)].name)
              }
              disabled={stepIndex === 0}
            >
              <ChevronLeft size={16} />
              Back
            </button>
            {stepIndex < currentSteps.length - 1 ? (
              <button
                className="btn-primary"
                onClick={() => navigate(currentSteps[stepIndex + 1].name)}
              >
                Next section
                <ChevronRight size={16} />
              </button>
            ) : (
              <button className="btn-primary" onClick={() => M(true)}>
                <Eye size={16} />
                Review PDF
              </button>
            )}
          </div>
        </section>
        <QuotationPreview
          bytes={bytes}
          updating={updating}
          error={error}
          retry={retry}
          mobile={mobile}
          tab={currentTab}
        />
      </div>
      <ResetDialog
        documentType={mode}
        open={resetOpen}
        onClose={() => RO(false)}
        onConfirm={reset}
      />
      {mode === "quotation" && deleteUndo && (
        <div className="undo-toast">
          Removed from quotation
          <button onClick={() => dispatch({ type: "undoRequested" })}>
            Undo
          </button>
          <button
            aria-label="Dismiss undo"
            onClick={() => dispatch({ type: "undoDismissed" })}
          >
            ×
          </button>
        </div>
      )}
      {notice && (
        <div role="alert" className="notice">
          {notice}
          <button onClick={() => F("")}>Dismiss</button>
        </div>
      )}
    </>
  );
}
