import {
  FileText,
  Users,
  Plus,
  Trash2,
  Copy,
  ArrowUp,
  ArrowDown,
  RotateCcw,
} from "lucide-react";
import { Field } from "./Field";
import { money } from "../document/format";
import type { useBranding } from "../branding/useBranding";
import type { Brand } from "../branding/useBranding";
export function BrandingEditor({
  brand,
  updateBrand,
  upload,
  restoreBrand,
}: ReturnType<typeof useBranding>) {
  return (
    <>
      <p className="hint">
        Your logo and contact details appear on every page. Changes save
        automatically.
      </p>
      {(["name", "phone", "email", "address"] as const).map((k) => (
        <Field
          key={k}
          label={
            {
              name: "Company name",
              phone: "Phone",
              email: "Email",
              address: "Address",
            }[k]
          }
          value={brand[k]}
          onChange={(v) => updateBrand(k, v)}
        />
      ))}
      {(["logo", "banner"] as const).map((k) => (
        <label className="upload" key={k}>
          <img src={brand[k]} />
          <span>
            Change {k}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => upload(e.target.files?.[0], k)}
            />
          </span>
        </label>
      ))}
      <button onClick={restoreBrand}>
        <RotateCcw size={16} />
        Restore original branding
      </button>
    </>
  );
}
