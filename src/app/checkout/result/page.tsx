import { Suspense } from "react";
import CheckoutResult from "@/components/CheckoutResult";

export default function CheckoutResultPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <CheckoutResult />
    </Suspense>
  );
}
