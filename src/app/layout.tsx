import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/provider/queryProv";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  subsets: ["latin"], // You can add other subsets if needed
  display: "swap",
});

export const metadata: Metadata = {
  title: "OPD Queue Management System",
  description: "",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} antialiased`}>
        <Toaster position="top-right" richColors />
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
