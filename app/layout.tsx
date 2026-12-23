import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Suspense } from "react";
import SiteChrome from "@/components/SiteChrome";
import { AuthProvider } from "@/components/AuthProvider";
import "./globals.css";

const poppins = Poppins({
  weight: ["300", "400", "500", "600", "700", "800"],
  subsets: ["latin"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RideNao | Find your next ride",
  description: "Browse and book your next car rental with RideNao.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AuthProvider>
          <Suspense fallback={null}>
            <SiteChrome />
          </Suspense>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
