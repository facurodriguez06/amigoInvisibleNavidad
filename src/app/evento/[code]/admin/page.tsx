import React, { Suspense } from "react";
import { AdminConsole } from "@/components/admin/admin-console";
import { normalizeRoomCode } from "@/lib/domain/code";

async function AdminRouteLoader({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <AdminConsole code={normalizeRoomCode(code)} />;
}

export default function EventAdminPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-cream-100 text-pine-900">
          <p className="font-display text-xl">Cargando panel del sorteo...</p>
        </div>
      }
    >
      <AdminRouteLoader params={params} />
    </Suspense>
  );
}
