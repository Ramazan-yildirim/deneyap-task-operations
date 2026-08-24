import type { Metadata, Viewport } from "next";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "DENEYAP Görev Takip",
    template: "%s | DENEYAP Görev Takip",
  },
  description: "T3 Vakfı DENEYAP Görev Takip ve Operasyon Sistemi",
  icons: {
    icon: "/brand/t3-symbol.png",
    apple: "/brand/t3-symbol.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#102f50",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
