import { Suspense } from "react";
import ProductDetail from "@/components/ProductDetail";

function ProductDetailFallback() {
  return (
    <div className="max-w-5xl mx-auto mt-4 text-gray-500 dark:text-gray-400">
      Loading product details...
    </div>
  );
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<ProductDetailFallback />}>
      {params.then(({ id }) => (
        <ProductDetail productIdParam={id} />
      ))}
    </Suspense>
  );
}
