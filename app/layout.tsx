import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kairós Dashboard",
  description: "Panel de seguimiento del clase Kairós",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
