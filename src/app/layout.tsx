import type { Metadata, Viewport } from "next";
import "./globals.css";
import TabBar from "@/components/TabBar";
import SWRegister from "@/components/SWRegister";
import AppBoot from "@/components/AppBoot";

export const metadata: Metadata = {
  title: "Home Workout",
  description: "5-day home workout plan — dumbbell and no-equipment days.",
  appleWebApp: { capable: true, title: "Workout", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#f2f2f7",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body className="min-h-dvh">
        <div className="backdrop" aria-hidden>
          <i />
          <i />
          <i />
        </div>
        <div className="mx-auto min-h-dvh w-full max-w-[480px]">{children}</div>
        <TabBar />
        <SWRegister />
        <AppBoot />
      </body>
    </html>
  );
}
