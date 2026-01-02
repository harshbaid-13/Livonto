import { Suspense } from "react";
import MediaHandler from "./MediaHandler";

export default function MediaPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <MediaHandler />
    </Suspense>
  );
}