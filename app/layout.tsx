import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RPG — Teste de autenticação",
  description: "Ambiente de teste de login Google com Supabase Auth.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
