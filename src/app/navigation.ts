import { Users, Layers3, ListChecks, FileText, Palette } from "lucide-react";
export const steps = [
  {
    name: "Details",
    label: "Customer details",
    icon: Users,
    help: "Who are you preparing this for?",
  },
  {
    name: "Plans",
    label: "Plans & prices",
    icon: Layers3,
    help: "Set the options your customer will see.",
  },
  {
    name: "Comparison",
    label: "Equipment",
    icon: ListChecks,
    help: "Edit specifications side by side.",
  },
  {
    name: "Terms",
    label: "Terms & payment",
    icon: FileText,
    help: "Set clear expectations for the work.",
  },
  {
    name: "Branding",
    label: "Business settings",
    icon: Palette,
    help: "Your identity on every quotation.",
  },
];

export type Section = (typeof steps)[number]["name"];
