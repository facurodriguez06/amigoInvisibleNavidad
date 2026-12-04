import React, { Suspense } from "react";
import { LiveRevealRoom } from "@/components/reveal/live-reveal-room";
import { normalizeRoomCode } from "@/lib/domain/code";

async function LiveRoomLoader({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <LiveRevealRoom code={normalizeRoomCode(code)} />;
}

export default function LiveRoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-pine-900 text-cream-50">
          <p className="font-display text-2xl">Preparando la sala de Navidad...</p>
        </div>
      }
    >
      <LiveRoomLoader params={params} />
    </Suspense>
  );
}
