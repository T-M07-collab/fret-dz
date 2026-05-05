import type { Metadata } from "next";
import "./globals.css";
import RootLanguageProvider from "@/components/RootLanguageProvider";

export const metadata: Metadata = {
  title: "Fret-DZ — B2B Delivery Solutions in Algeria",
  description: "Fret-DZ is Algeria's trusted B2B delivery partner. Fast, reliable, and fully trackable logistics solutions for businesses of all sizes.",
  keywords: "B2B delivery Algeria, freight Algeria, logistics DZ, business delivery, fret-dz",
  openGraph: {
    title: "Fret-DZ — B2B Delivery Solutions",
    description: "Algeria's most reliable B2B delivery partner. Fast, trackable, and built for business.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <RootLanguageProvider>
          {children}
        </RootLanguageProvider>
      </body>
    </html>
  );
}
