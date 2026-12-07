import type { Metadata } from "next";
import { Epilogue, Lexend } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import Providers from "./providers";

const epilogue = Epilogue({
  subsets: ["latin"],
  variable: "--font-epilogue",
  display: "swap",
  weight: ["600", "700"],
});

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "MedStorage",
  description: "Controle pessoal de estoque de medicamentos",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${epilogue.variable} ${lexend.variable}`}>
      <body className="bg-mist font-sans text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
