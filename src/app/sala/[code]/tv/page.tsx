import React, { Suspense } from "react";
import { LiveRevealRoom } from "@/components/reveal/live-reveal-room";
import { normalizeRoomCode } from "@/lib/domain/code";

async function TvRoomLoader({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <LiveRevealRoom code={normalizeRoomCode(code)} tvMode />;
}

export default function TvProjectionPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-pine-900 text-cream-50">
          <p className="font-display text-2xl">
            Preparando proyección en TV...
          </p>
        </div>
      }
    >
      <TvRoomLoader params={params} />
    </Suspense>
  );
}
