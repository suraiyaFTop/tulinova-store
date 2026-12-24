import type { Metadata } from "next";
import OrdersTracker from "@/components/OrdersTracker";

export const metadata: Metadata = {
  title: "Track Orders & Custom Requests | TuliNova",
  description:
    "Track your TuliNova order by Order ID or phone number, view live delivery progress, estimated delivery windows, and manage custom art requests.",
};

export default function OrdersPage() {
  return <OrdersTracker />;
}
