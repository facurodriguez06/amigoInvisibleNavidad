import React from "react";
import {
  FairyGarland,
  SnowfallCanvas,
} from "@/components/christmas/atmosphere";
import { InteractiveBauble } from "@/components/christmas/interactive-bauble";
import {
  InteractiveGiftBox,
  InteractiveHangingStar,
  InteractiveJingleBells,
  InteractiveSnowyPine,
  InteractiveTwinkleStar,
} from "@/components/christmas/interactive-ornaments";
import { HolidayMusicPlayer } from "@/components/christmas/music-player";
import {
  CandyCaneBow,
  ChristmasTreeCrest,
  ChristmasWreath,
  HollySprig,
  PineBoughCorner,
  WinterPineSkyline,
} from "@/components/christmas/ornaments";
import { HomeForms } from "@/components/home/home-forms";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-cream-100 text-ink-900">
      {/* Lush Interactive Festive Hero — 100% Flat Solid Colors, Zero Gradients */}
      <header className="relative overflow-hidden bg-pine-900 text-cream-50">
        {/* 60fps flat geometric snowfall inside the pine night sky */}
        <SnowfallCanvas
          density={46}
          tone="dark"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Evergreen garland swag with twinkling Christmas bulbs */}
        <div className="pointer-events-none relative z-10 w-full">
          <FairyGarland className="h-12 w-full" />
        </div>

        {/* Lush pine branch corners framing the sky */}
        <PineBoughCorner className="pointer-events-none absolute top-0 left-0 z-10 h-28 w-44 sm:h-36 sm:w-56" />
        <PineBoughCorner className="pointer-events-none absolute top-0 right-0 z-10 h-28 w-44 -scale-x-100 sm:h-36 sm:w-56" />

        {/* Interactive Star Constellation in the Night Sky (tap to spin & chime!) */}
        <div className="absolute top-28 left-[19%] z-20 hidden sm:block">
          <InteractiveTwinkleStar className="h-7 w-7" noteIndex={0} />
        </div>
        <div className="absolute top-48 left-[24%] z-20 hidden md:block">
          <InteractiveTwinkleStar
            className="h-5 w-5"
            noteIndex={1}
            colorClass="text-cream-50"
          />
        </div>
        <div className="absolute top-16 left-[33%] z-20 hidden lg:block">
          <InteractiveTwinkleStar className="h-6 w-6" noteIndex={2} />
        </div>
        <div className="absolute top-16 right-[33%] z-20 hidden lg:block">
          <InteractiveTwinkleStar className="h-6 w-6" noteIndex={3} />
        </div>
        <div className="absolute top-28 right-[19%] z-20 hidden sm:block">
          <InteractiveTwinkleStar className="h-7 w-7" noteIndex={4} />
        </div>
        <div className="absolute top-48 right-[24%] z-20 hidden md:block">
          <InteractiveTwinkleStar
            className="h-5 w-5"
            noteIndex={5}
            colorClass="text-cream-50"
          />
        </div>

        {/* Interactive Hanging Baubles & Faceted Christmas Star Ornaments */}
        <div className="absolute top-2 left-3 z-20 hidden items-start gap-2 md:flex lg:left-8 lg:gap-3">
          <InteractiveBauble
            variant="crimson"
            className="h-36 w-14"
            pitchIndex={0}
            idleClass="animate-bauble-slow"
          />
          <InteractiveHangingStar
            variant="gold"
            className="h-40 w-15"
            noteIndex={1}
            idleClass="animate-bauble-slower"
          />
          <div className="hidden lg:block">
            <InteractiveBauble
              variant="snowflake"
              className="h-28 w-12"
              pitchIndex={2}
              idleClass="animate-bauble-slow"
            />
          </div>
          <div className="hidden xl:block">
            <InteractiveHangingStar
              variant="ivory"
              className="h-28 w-11"
              noteIndex={3}
              idleClass="animate-bauble-slower"
            />
          </div>
        </div>

        <div className="absolute top-2 right-3 z-20 hidden items-start gap-2 md:flex lg:right-8 lg:gap-3">
          <div className="hidden xl:block">
            <InteractiveHangingStar
              variant="ivory"
              className="h-28 w-11"
              noteIndex={4}
              idleClass="animate-bauble-slower"
            />
          </div>
          <div className="hidden lg:block">
            <InteractiveBauble
              variant="snowflake"
              className="h-28 w-12"
              pitchIndex={1}
              idleClass="animate-bauble-slow"
            />
          </div>
          <InteractiveHangingStar
            variant="gold"
            className="h-40 w-15"
            noteIndex={5}
            idleClass="animate-bauble-slower"
          />
          <InteractiveBauble
            variant="crimson"
            className="h-36 w-14"
            pitchIndex={0}
            idleClass="animate-bauble-slow"
          />
        </div>

        {/* Center Hero Content */}
        <div className="relative z-10 mx-auto max-w-4xl px-6 pt-2 pb-16 text-center sm:pt-4 sm:pb-20">
          <div className="animate-editorial-scale mx-auto inline-flex items-center gap-2.5 rounded-full border border-gold-500/80 bg-pine-950 px-5 py-1.5 shadow-sm">
            <ChristmasTreeCrest className="h-5 w-5" />
            <span className="text-xs font-bold tracking-wider text-gold-300 uppercase">
              Edición Especial de Nochebuena
            </span>
          </div>

          <p className="animate-editorial-up delay-75 font-script mt-4 text-3xl text-gold-300 sm:text-4xl">
            ¡Felices Fiestas!
          </p>

          <h1 className="animate-curtain-reveal delay-75 mt-1 pb-1 font-display text-4xl leading-[1.15] font-bold tracking-tight text-cream-50 sm:text-6xl">
            Amigo Invisible de Navidad
          </h1>

          <p className="animate-editorial-up delay-150 mx-auto mt-3 max-w-xl text-base leading-relaxed font-medium text-cream-200 sm:text-lg">
            Sorteo secreto por correo, prendas divertidas y revelación
            sincronizada en la tele y en todos los celulares.
          </p>

          <div className="mt-5 flex items-center justify-center gap-4">
            <span className="animate-rule-draw delay-225 h-0.5 w-16 rounded-full bg-gold-500/70" />
            <div className="animate-editorial-scale delay-225">
              <HollySprig className="h-8 w-20" />
            </div>
            <span className="animate-rule-draw delay-225 h-0.5 w-16 rounded-full bg-gold-500/70" />
          </div>

          {/* Interactive Pill Holiday Music Box */}
          <div className="animate-editorial-up delay-300 mt-5 flex justify-center">
            <HolidayMusicPlayer />
          </div>
        </div>

        {/* Grounded Winter Skyline with Shakeable Pines Planted Directly IN the Snow Hills */}
        <div className="relative z-10 -mb-px w-full">
          <WinterPineSkyline
            className="block h-24 w-full sm:h-32"
            bottomColor="#F7F1E5"
          />

          {/* Left snow hill planted pines (trunks embedded directly in the cream snow line) */}
          <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 mx-auto flex max-w-7xl items-end justify-between px-4 sm:px-10">
            <div className="pointer-events-auto flex items-end gap-1.5 translate-y-1">
              <InteractiveSnowyPine className="h-28 w-24 sm:h-36 sm:w-32" />
              <div className="hidden translate-y-1 sm:block">
                <InteractiveSnowyPine className="h-22 w-20" />
              </div>
            </div>

            <div className="pointer-events-auto flex items-end gap-1.5 translate-y-1">
              <div className="hidden translate-y-1 sm:block">
                <InteractiveSnowyPine className="h-22 w-20" />
              </div>
              <InteractiveSnowyPine className="h-28 w-24 sm:h-36 sm:w-32" />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-6 pb-14 sm:px-6 sm:pt-8 sm:pb-16">
        <HomeForms />
      </main>

      {/* Friendly Interactive Festive Footer */}
      <footer className="border-t border-cream-300 bg-cream-50 py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-center gap-3 px-4 text-center">
          <div className="flex items-center gap-5">
            <CandyCaneBow className="h-10 w-10" />
            <InteractiveGiftBox className="h-12 w-12" />
            <ChristmasWreath className="h-12 w-12" />
            <InteractiveJingleBells className="h-11 w-11" />
          </div>
          <p className="font-script text-3xl text-crimson-600">
            Feliz Navidad
          </p>
          <p className="text-xs font-semibold tracking-wider text-ink-600 uppercase">
            Nochebuena · Sorteo secreto, prendas y revelación en vivo
          </p>
        </div>
      </footer>
    </div>
  );
}
