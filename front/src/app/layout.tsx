import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Askademia",
  description: "Askademia é uma plataforma de perguntas e respostas",
  keywords: ["askademia", "monitorias", "DevQ&A", "perguntas", "respostas"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-br">
      <body>
        {children}
      </body>
    </html>
  );
}
