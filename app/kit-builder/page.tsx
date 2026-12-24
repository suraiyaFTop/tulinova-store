import type { Metadata } from "next";
import ArtKitBuilder from "@/components/ArtKitBuilder";

export const metadata: Metadata = {
  title: "Build Your Own Art Kit | TuliNova",
  description:
    "Curate a custom TuliNova art kit from canvases, sketchbooks, paints, brushes, and gift packaging — save 10% automatically.",
};

export default function KitBuilderPage() {
  return <ArtKitBuilder />;
}
