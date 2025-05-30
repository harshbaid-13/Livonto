import { Suspense } from "react";
import EditProperty from "./EditHandler";

export default function EditPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <EditProperty />
    </Suspense>
  );
}