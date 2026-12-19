import type { Brand } from "../branding/useBranding";
import type { FontRegistration } from "@formepdf/react";
let fonts: Promise<FontRegistration[]> | undefined;
async function loadBytes(url: string) {
  const r = await fetch(url);
  if (!r.ok) throw Error("A PDF asset could not be loaded. Please retry.");
  return new Uint8Array(await r.arrayBuffer());
}
export function loadFonts() {
  return (fonts ??= Promise.all(
    ["/assets/body.ttf", "/assets/body-bold.ttf", "/assets/gujarati.ttf"].map(
      loadBytes,
    ),
  )
    .then(([body, bold, gujarati]) => [
      { family: "Body", src: body },
      { family: "Body", src: bold, fontWeight: 700 },
      { family: "Gujarati", src: gujarati },
    ])
    .catch((error) => {
      fonts = undefined;
      throw error;
    }));
}
async function image(source: string, banner: boolean) {
  const response = await fetch(source);
  if (!response.ok) throw Error("The logo or banner could not be loaded.");
  const bitmap = await createImageBitmap(await response.blob());
  try {
    const canvas = document.createElement("canvas");
    canvas.width = banner ? 1800 : 320;
    canvas.height = banner ? 522 : 320;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("PDF image preparation is unavailable.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const scale = (banner ? Math.max : Math.min)(
      canvas.width / bitmap.width,
      canvas.height / bitmap.height,
    );
    const width = bitmap.width * scale,
      height = bitmap.height * scale;
    ctx.drawImage(
      bitmap,
      (canvas.width - width) / 2,
      (canvas.height - height) / 2,
      width,
      height,
    );
    return canvas.toDataURL(banner ? "image/jpeg" : "image/png", 0.92);
  } finally {
    bitmap.close();
  }
}
export async function prepareBrand(brand: Brand): Promise<Brand> {
  const [logo, banner] = await Promise.all([
    image(brand.logo, false),
    image(brand.banner, true),
  ]);
  return { ...brand, logo, banner };
}

let stamp: Promise<string> | undefined;
export function loadBillStamp(): Promise<string> {
  return (stamp ??= fetch("/assets/varni-stamp-selected.png")
    .then((response) => {
      if (!response.ok)
        throw Error("The bill stamp could not be loaded. Please retry.");
      return response.blob();
    })
    .then(async (blob) => {
      const bitmap = await createImageBitmap(blob);
      try {
        // Four pixels per PDF point, preserving alpha without embedding the full original.
        const canvas = document.createElement("canvas");
        canvas.width = 328;
        canvas.height = 328;
        const context = canvas.getContext("2d");
        if (!context) throw Error("The bill stamp could not be prepared.");
        context.drawImage(bitmap, 0, 0, 328, 328);
        return canvas.toDataURL("image/png");
      } finally {
        bitmap.close();
      }
    })
    .catch((error) => {
      stamp = undefined;
      throw error;
    }));
}
