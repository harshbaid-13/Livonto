import { Suspense } from "react";
import CallbackHandler from "./CallbackHandler";

export default function CallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <CallbackHandler />
    </Suspense>
  );
}