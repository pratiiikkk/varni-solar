import { useState } from "react";
import type { Dispatch } from "react";
import {
  Bookmark,
  Plus,
  Search,
  Check,
  Layers3,
  PanelTop,
  MoreHorizontal,
  Pencil,
  Trash2,
  RefreshCw,
  ChevronLeft,
} from "lucide-react";
import type { Draft, QuotationAction } from "../quotation/state";
import type { QuotationPreset } from "./model";
import { usePresets } from "./usePresets";
import { PresetDialog } from "./PresetDialog";
type Screen =
  | { kind: "browse" }
  | { kind: "save" }
  | { kind: "rename" | "load" | "update" | "delete"; preset: QuotationPreset };
export function PresetManager({
  draft,
  dispatch,
}: {
  draft: Draft;
  dispatch: Dispatch<QuotationAction>;
}) {
  const store = usePresets();
  const [screen, setScreen] = useState<Screen | null>(null),
    [query, setQuery] = useState(""),
    [name, setName] = useState(""),
    [menu, setMenu] = useState(""),
    [message, setMessage] = useState("");
  function go(next: Screen) {
    setMenu("");
    setScreen(next);
    if (next.kind === "save") setName(draft.panels + "-panel package");
    if (next.kind === "rename") setName(next.preset.name);
  }
  const close = () => {
    setScreen(null);
    setMenu("");
  };
  const visible = store.presets.filter(
    (p) =>
      p.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()) ||
      p.content.panels.includes(query),
  );
  function nameForm() {
    if (screen?.kind !== "save" && screen?.kind !== "rename") return;
    const success =
      screen.kind === "save"
        ? store.save(name, draft)
        : store.rename(screen.preset.id, name);
    if (success) {
      setMessage(screen.kind === "save" ? "Preset saved." : "Preset renamed.");
      if (screen.kind === "save") close();
      else go({ kind: "browse" });
    }
  }
  return (
    <section className="mb-6">
      <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-2">
        <button
          className="min-w-0 flex-1 justify-start gap-3 border-transparent bg-transparent px-3 py-2 text-left"
          onClick={() => {
            setQuery("");
            go({ kind: "browse" });
          }}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <Bookmark size={18} />
          </span>
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-slate-800">
              Choose a preset
            </span>
            <span className="block text-xs font-normal text-slate-500">
              {store.presets.length
                ? store.presets.length + " saved packages"
                : "Start from a saved package"}
            </span>
          </span>
        </button>
        <button
          title="Save current quotation as preset"
          aria-label="Save current quotation as preset"
          className="shrink-0 border-transparent bg-slate-50 px-3 py-3"
          onClick={() => go({ kind: "save" })}
        >
          <Plus size={18} />
        </button>
      </div>
      {message && (
        <p
          role="status"
          className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700"
        >
          <Check size={13} />
          {message}
        </p>
      )}
      {store.error && !screen && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {store.error}
        </p>
      )}
      {screen && (
        <PresetDialog
          title={
            screen.kind === "browse"
              ? "Your quotation presets"
              : screen.kind === "save"
                ? "Save a preset"
                : screen.kind === "rename"
                  ? "Rename preset"
                  : screen.kind === "load"
                    ? "Use this preset?"
                    : screen.kind === "update"
                      ? "Update saved preset?"
                      : "Delete preset?"
          }
          subtitle={
            screen.kind === "browse"
              ? "Your packages, ready for the next customer."
              : screen.kind === "save"
                ? "Keep this package ready to use again."
                : screen.kind === "rename"
                  ? "Give this package a name you can find easily."
                  : screen.kind === "load"
                    ? "Customer details and date will stay unchanged."
                    : screen.kind === "update"
                      ? "Replace this saved package with your current quote."
                      : "Your current quotation will stay unchanged."
          }
          onClose={close}
        >
          {screen.kind === "browse" ? (
            <>
              <div className="flex gap-3 px-6 py-4">
                <label className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-slate-200 px-3 text-slate-400">
                  <Search size={17} />
                  <input
                    className="min-w-0 w-full bg-transparent py-2.5 text-sm text-slate-800 outline-none"
                    aria-label="Search presets"
                    placeholder="Search by name or panel count"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <button
                  className="btn-primary shrink-0"
                  aria-label="Save current quotation"
                  onClick={() => go({ kind: "save" })}
                >
                  <Plus size={16} />
                  <span className="hidden sm:inline">Save current</span>
                </button>
              </div>
              {store.error && (
                <p role="alert" className="px-6 pb-4 text-sm text-red-600">
                  {store.error}
                </p>
              )}
              <div className="preset-library">
                {!visible.length ? (
                  <div className="px-4 py-12 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                      <Bookmark size={23} />
                    </div>
                    <h3 className="text-base font-semibold text-slate-800">
                      {query
                        ? "No matching presets"
                        : "Your first preset starts here"}
                    </h3>
                    <p className="mx-auto mt-2 mb-5 max-w-xs text-sm leading-relaxed text-slate-500">
                      {query
                        ? "Try another name or panel count."
                        : "Save your current prices, equipment and terms as a reusable package."}
                    </p>
                    {!query && (
                      <button onClick={() => go({ kind: "save" })}>
                        <Plus size={16} />
                        Save current quotation
                      </button>
                    )}
                  </div>
                ) : (
                  visible.map((p) => (
                    <article
                      key={p.id}
                      className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-50 text-blue-600">
                            <PanelTop size={20} />
                          </div>
                          <div className="min-w-0">
                            <h3 className="break-words text-sm font-semibold text-slate-900">
                              {p.name}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                              {p.content.panels} panels{" "}
                              <span className="mx-1">·</span>
                              {p.content.plans.length} plans
                            </p>
                          </div>
                        </div>
                        <button
                          className="shrink-0 border-transparent p-1.5 text-slate-400"
                          aria-label={"Manage " + p.name}
                          aria-expanded={menu === p.id}
                          onClick={() => setMenu(menu === p.id ? "" : p.id)}
                        >
                          <MoreHorizontal size={19} />
                        </button>
                      </div>
                      <p className="my-4 truncate text-xs text-slate-500">
                        {p.content.plans.map((plan) => plan.name).join(" · ")}
                      </p>
                      {menu === p.id && (
                        <div className="mb-3 grid gap-1 rounded-lg bg-slate-50 p-2">
                          <button
                            className="justify-start border-transparent bg-transparent text-xs"
                            onClick={() => go({ kind: "rename", preset: p })}
                          >
                            <Pencil size={14} />
                            Rename
                          </button>
                          <button
                            className="justify-start border-transparent bg-transparent text-xs"
                            onClick={() => go({ kind: "update", preset: p })}
                          >
                            <RefreshCw size={14} />
                            Replace with current quote
                          </button>
                          <button
                            className="justify-start border-transparent bg-transparent text-xs text-red-600"
                            onClick={() => go({ kind: "delete", preset: p })}
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      )}
                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                        <span className="text-xs text-slate-400">
                          {p.content.rows.length} equipment fields
                        </span>
                        <button
                          className="px-3 py-1.5 text-xs text-blue-700"
                          aria-label={"Use " + p.name}
                          onClick={() => go({ kind: "load", preset: p })}
                        >
                          Use preset
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
              <footer className="preset-dialog-footer">
                <span className="text-xs text-slate-400">
                  Saved on this device
                </span>
                <button onClick={close}>Done</button>
              </footer>
            </>
          ) : screen.kind === "save" || screen.kind === "rename" ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                nameForm();
              }}
            >
              <div className="px-6 py-6">
                <label className="field">
                  Preset name
                  <input
                    autoFocus
                    value={name}
                    placeholder="e.g. Residential · 12 panels"
                    onChange={(e) => {
                      setName(e.target.value);
                    }}
                  />
                </label>
                {screen.kind === "save" && (
                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700">
                      <Layers3 size={16} />
                      {draft.panels} panels · {draft.plans.length} plans
                    </div>
                    <p className="text-xs leading-relaxed text-slate-500">
                      Includes prices, equipment, service durations and terms.
                      Customer details and date are excluded.
                    </p>
                  </div>
                )}
                {store.error && (
                  <p role="alert" className="mt-3 text-sm text-red-600">
                    {store.error}
                  </p>
                )}
              </div>
              <footer className="preset-dialog-footer">
                <button type="button" onClick={() => go({ kind: "browse" })}>
                  <ChevronLeft size={15} />
                  Back
                </button>
                <button className="btn-primary" type="submit">
                  {screen.kind === "save" ? "Save preset" : "Save name"}
                </button>
              </footer>
            </form>
          ) : (
            <>
              <div className="px-6 py-6">
                <div className="rounded-xl border border-slate-200 p-4">
                  <h3 className="break-words font-semibold text-slate-900">
                    {screen.preset.name}
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {screen.preset.content.panels} panels ·{" "}
                    {screen.preset.content.plans.length} plans
                  </p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-500">
                  {screen.kind === "load"
                    ? "This replaces the panel count, plans, prices, equipment and terms in your current quote."
                    : screen.kind === "update"
                      ? "The current prices, equipment and terms will replace the saved values."
                      : "This removes the saved preset from this browser."}
                </p>
                {store.error && (
                  <p role="alert" className="mt-3 text-sm text-red-600">
                    {store.error}
                  </p>
                )}
              </div>
              <footer className="preset-dialog-footer">
                <button onClick={() => go({ kind: "browse" })}>Cancel</button>
                <button
                  className={
                    screen.kind === "delete"
                      ? "border-red-600 bg-red-600 text-white"
                      : "btn-primary"
                  }
                  onClick={() => {
                    if (screen.kind === "load") {
                      dispatch({
                        type: "presetLoaded",
                        content: screen.preset.content,
                      });
                      setMessage(
                        "Loaded " +
                          screen.preset.name +
                          ". Customer and date kept.",
                      );
                      close();
                    } else if (screen.kind === "update") {
                      if (store.update(screen.preset.id, draft)) {
                        setMessage("Preset updated.");
                        go({ kind: "browse" });
                      }
                    } else if (store.remove(screen.preset.id)) {
                      setMessage("Preset deleted.");
                      go({ kind: "browse" });
                    }
                  }}
                >
                  {screen.kind === "load"
                    ? "Use this preset"
                    : screen.kind === "update"
                      ? "Update preset"
                      : "Delete preset"}
                </button>
              </footer>
            </>
          )}
        </PresetDialog>
      )}
    </section>
  );
}
