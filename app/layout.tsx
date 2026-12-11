import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RPG — Sua plataforma de jogo",
  description: "Organize campanhas, personagens e sessões em um só lugar.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
