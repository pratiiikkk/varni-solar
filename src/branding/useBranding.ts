import { useEffect, useState } from "react";
export type Brand = {
  name: string;
  phone: string;
  email: string;
  address: string;
  logo: string;
  banner: string;
};
export const base: Brand = {
  name: "Varni Solar Cleaning",
  phone: "",
  email: "",
  address: "Surat, Gujarat",
  logo: "/assets/logo.png",
  banner: "/assets/banner.png",
};

export function useBranding(onError: (message: string) => void) {
  const [brand, setBrand] = useState<Brand>(() => {
    try {
      return {
        ...base,
        ...JSON.parse(localStorage.getItem("varni-brand") || "{}"),
      };
    } catch {
      return { ...base };
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem("varni-brand", JSON.stringify(brand));
    } catch {
      onError("Branding could not be saved. Try smaller images.");
    }
  }, [brand, onError]);
  function updateBrand(key: keyof Brand, value: string) {
    setBrand((current) => ({ ...current, [key]: value }));
  }
  function upload(file: File | undefined, key: "logo" | "banner") {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      onError("Choose a PNG, JPEG or WebP image.");
      return;
    }
    if (file.size > 8e6) {
      onError("Choose an image smaller than 8 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onerror = () =>
      onError("Image could not be read. Please try again.");
    reader.onload = () =>
      setBrand((current) => ({ ...current, [key]: String(reader.result) }));
    reader.readAsDataURL(file);
  }
  return {
    brand,
    updateBrand,
    upload,
    restoreBrand: () => setBrand({ ...base }),
  };
}
