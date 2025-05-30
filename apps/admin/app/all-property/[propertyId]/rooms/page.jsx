import { Suspense } from "react";
import RoomsHandler from "./RoomsHandler";

export default function RoomsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <RoomsHandler />
    </Suspense>
  );
}