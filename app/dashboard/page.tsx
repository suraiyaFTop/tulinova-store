import { Suspense } from "react";
import ArtCatalog from "@/components/ArtCatalog";

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto mt-6 text-gray-500">
          Loading art supplies catalog...
        </div>
      }
    >
      <ArtCatalog />
    </Suspense>
  );
}
