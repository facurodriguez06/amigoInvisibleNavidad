import React, { Suspense } from "react";
import { ConfirmInviteView } from "@/components/confirm/confirm-invite-view";

async function ConfirmRouteLoader({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ConfirmInviteView token={token} />;
}

export default function ConfirmInvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-pine-900 text-cream-50">
          <p className="font-display text-2xl">Cargando invitación...</p>
        </div>
      }
    >
      <ConfirmRouteLoader params={params} />
    </Suspense>
  );
}
