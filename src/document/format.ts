export const serviceText = (v: string) =>
  v.trim() === "0" ? "No free service" : v + " of free service";
export const money = (n: string) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(
    Number(n) || 0,
  );
