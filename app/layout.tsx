import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ite.food — Rencana dapur lebih ringan",
  description: "Temukan ide menu rumahan, atur belanja sesuai anggaran, dan masak dengan resep yang jelas.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
