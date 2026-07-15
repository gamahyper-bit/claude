import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "Treino",
  description: "Acompanhamento pessoal de treino de academia",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#09090b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full">
        <main className="mx-auto w-full max-w-lg px-4 pt-4 pb-24">
          {children}
        </main>
        <Nav />
      </body>
    </html>
  );
}
