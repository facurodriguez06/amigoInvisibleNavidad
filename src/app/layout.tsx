import type { Metadata, Viewport } from "next";
import { Fraunces, Great_Vibes, Nunito } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-great-vibes",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#133B2D",
};

export const metadata: Metadata = {
  title: "Nochebuena — Amigo Invisible de Navidad",
  description:
    "Organiza tu Amigo Invisible de Navidad con sorteo secreto por correo, prendas divertidas y revelación sincronizada en pantalla y celulares mediante código QR.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${greatVibes.variable} ${nunito.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-cream-100 text-ink-900 font-sans selection:bg-crimson-600 selection:text-cream-50">
        {children}
      </body>
    </html>
  );
}
