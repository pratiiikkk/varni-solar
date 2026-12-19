import { addMissingDefaults } from "./defaults";
import { useState } from "react";
import type { Draft } from "../quotation/state";
import { capturePreset, checkedName, decodePresets } from "./model";
import type { QuotationPreset } from "./model";
const KEY = "varni-quotation-presets-v1";
export function usePresets() {
  const [state, setState] = useState<{
    presets: QuotationPreset[];
    error: string;
  }>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const value = raw ? JSON.parse(raw) : [];
      const migrated =
        value &&
        typeof value === "object" &&
        !Array.isArray(value) &&
        value.version === 2 &&
        Array.isArray(value.presets);
      const saved = migrated ? value.presets : value;
      if (!Array.isArray(saved)) throw Error();
      const decoded = decodePresets(saved);
      const valid = decoded.length === saved.length;
      const presets = migrated ? decoded : addMissingDefaults(decoded);
      if (!migrated && valid) {
        try {
          localStorage.setItem(KEY, JSON.stringify({ version: 2, presets }));
        } catch {
          return {
            presets,
            error:
              "Default presets are available but could not be saved. Check browser storage.",
          };
        }
      }
      return {
        presets,
        error: valid
          ? ""
          : "Some saved presets could not be read. Existing browser data is unchanged until you save.",
      };
    } catch {
      return {
        presets: [],
        error:
          "Saved presets could not be read. Browser data has not been changed.",
      };
    }
  });
  function persist(next: QuotationPreset[]) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ version: 2, presets: next }));
      setState({ presets: next, error: "" });
      return true;
    } catch {
      setState((s) => ({
        ...s,
        error:
          "Presets could not be saved. Check your browser storage and try again.",
      }));
      return false;
    }
  }
  function run(action: () => boolean) {
    try {
      return action();
    } catch (error) {
      setState((s) => ({
        ...s,
        error:
          error instanceof Error ? error.message : "Could not save preset.",
      }));
      return false;
    }
  }
  return {
    ...state,
    save: (name: string, draft: Draft) =>
      run(() =>
        persist([
          ...state.presets,
          {
            id: crypto.randomUUID(),
            name: checkedName(name, state.presets),
            content: capturePreset(draft),
          },
        ]),
      ),
    rename: (id: string, name: string) =>
      run(() => {
        const clean = checkedName(name, state.presets, id);
        return persist(
          state.presets.map((p) => (p.id === id ? { ...p, name: clean } : p)),
        );
      }),
    update: (id: string, draft: Draft) =>
      persist(
        state.presets.map((p) =>
          p.id === id ? { ...p, content: capturePreset(draft) } : p,
        ),
      ),
    remove: (id: string) => persist(state.presets.filter((p) => p.id !== id)),
  };
}
