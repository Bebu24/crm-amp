import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRM-AMP | Solicitudes de asesoría",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
