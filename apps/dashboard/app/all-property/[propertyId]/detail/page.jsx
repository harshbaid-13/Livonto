import { Suspense } from "react";
import PropertyDetail from "./DetailHandler";

export default function PropertyDetailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <PropertyDetail />
    </Suspense>
  );
}