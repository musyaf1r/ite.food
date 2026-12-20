import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ite.food | Rencana masak dan belanja",
  description: "Susun menu rumahan dan daftar belanja sesuai anggaran, bahan, dan alat masak.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
