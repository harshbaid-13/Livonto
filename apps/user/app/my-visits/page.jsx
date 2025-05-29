"use client";
import { user_role, Visits } from "ui";

export default function VisitsPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Visits role={user_role.USER} />
    </div>
  );
}
