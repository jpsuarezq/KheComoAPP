import type { Metadata } from "next";
import { Poppins, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Khé Como? | Descubre los Mejores Restaurantes",
  description: "Plataforma de reseñas gastronómicas con IA. Descubre restaurantes, comparte tus experiencias y gana Tragacoins.",
  keywords: ["restaurantes", "reseñas", "gastronomía", "comida", "Tragacoins"],
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body
        className={`${poppins.variable} ${geistMono.variable} antialiased font-[var(--font-poppins)]`}
      >
        <Navbar />
        <main className="pt-16 sm:pt-20">
          {children}
        </main>
      </body>
    </html>
  );
}
